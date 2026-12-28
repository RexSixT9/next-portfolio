"use client";

import * as React from "react";

export type FestiveMode = "full" | "gentle" | "static";

/** Fired by interactive decorations (the sparkler) to request a canvas burst. */
export const FESTIVE_BURST_EVENT = "festive:burst";

export type FestiveBurstDetail = {
  x: number;
  y: number;
  strength?: number;
};

type Flake = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  sway: number;
  phase: number;
  opacity: number;
  pushVx: number;
};

type Mote = {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  drift: number;
  twinkle: number;
  alpha: number;
  ice: boolean;
};

type Spark = {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  rotation: number;
  spin: number;
  gravity: number;
  drag: number;
  ice: boolean;
};

type Ripple = {
  active: boolean;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  size: number;
};

type Pointer = {
  x: number;
  y: number;
  vx: number;
  lastX: number;
  lastMove: number;
  lastTime: number;
  lastSpawnX: number;
  lastSpawnY: number;
  lastSpawnTime: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const INTERACTIVE_TARGETS =
  "a, button, input, textarea, select, summary, label, [role='dialog'], [role='tooltip'], [contenteditable='true']";

function isInteractiveTarget(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest(INTERACTIVE_TARGETS));
}

function makeSprite(size: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) paint(ctx);
  return canvas;
}

/** Soft circular flake pre-rendered once per theme instead of arc + fill per flake. */
function makeFlakeSprite(rgb: string) {
  return makeSprite(32, (ctx) => {
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, `rgba(${rgb}, 1)`);
    gradient.addColorStop(0.3, `rgba(${rgb}, 0.95)`);
    gradient.addColorStop(0.55, `rgba(${rgb}, 0.42)`);
    gradient.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
  });
}

/** Four-point star sprite used for ambient dust, pointer trail, and bursts. */
function makeSparkSprite(rgb: string) {
  return makeSprite(48, (ctx) => {
    const c = 24;
    const r = 20;
    const q = 3.2;
    ctx.fillStyle = `rgb(${rgb})`;
    ctx.beginPath();
    ctx.moveTo(c, c - r);
    ctx.quadraticCurveTo(c + q, c - q, c + r, c);
    ctx.quadraticCurveTo(c + q, c + q, c, c + r);
    ctx.quadraticCurveTo(c - q, c + q, c - r, c);
    ctx.quadraticCurveTo(c - q, c - q, c, c - r);
    ctx.closePath();
    ctx.fill();
  });
}

function createFlakes(
  width: number,
  height: number,
  count: number,
  compact: boolean,
  mode: FestiveMode
): Flake[] {
  const maxRadius = compact ? 2.1 : 2.5;
  const gentle = mode === "gentle";
  return Array.from({ length: count }, () => {
    const depth = 0.45 + Math.random() * 0.55;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius: (0.6 + Math.random() * (maxRadius - 0.6)) * depth,
      speed:
        (gentle ? 8 + Math.random() * 13 : 17 + Math.random() * 40) *
        (0.6 + depth * 0.5),
      drift: (Math.random() - 0.5) * (gentle ? 3 : 12),
      sway: 3 + Math.random() * 11,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.35 + Math.random() * 0.5,
      pushVx: 0,
    };
  });
}

function createMotes(width: number, height: number, count: number): Mote[] {
  return Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: 5 + Math.random() * 7,
    phase: Math.random() * Math.PI * 2,
    speed: 2.5 + Math.random() * 5,
    drift: 4 + Math.random() * 10,
    twinkle: 0.5 + Math.random() * 1.1,
    alpha: 0.18 + Math.random() * 0.34,
    ice: i % 4 === 3,
  }));
}

/**
 * Single Canvas 2D pass for the whole festive layer: theme-aware snow, slow
 * gold dust, pointer sparkle trail, click bursts that avoid controls, and
 * sparkler bursts requested through `FESTIVE_BURST_EVENT`. Sprites are
 * pre-rendered, particles use fixed pools, and the static/gentle/full modes
 * share one setup so reduced-motion visitors still see a complete scene.
 * The single rAF loop pauses via the parent overlay when the tab is hidden.
 */
export function FestiveCanvas({
  mode,
  compact,
  dark,
}: {
  mode: FestiveMode;
  compact: boolean;
  dark: boolean;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animated = mode !== "static";
    const interactive = mode === "full";
    const gentleBurst = mode === "gentle";

    const flakeCount =
      mode === "static"
        ? compact
          ? 20
          : 38
        : mode === "gentle"
          ? compact
          ? 22
          : 36
          : compact
            ? 42
            : 92;

    const moteCount =
      mode === "static"
        ? compact
          ? 4
          : 7
        : mode === "gentle"
          ? compact
          ? 5
          : 8
          : compact
            ? 8
            : 13;

    const maxSparks = compact ? 30 : 56;
    const maxRipples = 4;

    const palette = dark
      ? { snow: "255, 255, 255", gold: "253, 224, 155", ice: "191, 219, 254" }
      : { snow: "125, 211, 252", gold: "217, 149, 26", ice: "96, 165, 250" };
    const goldStroke = dark ? "rgba(253, 224, 155, 0.9)" : "rgba(217, 149, 26, 0.9)";

    const flakeSprite = makeFlakeSprite(palette.snow);
    const goldSprite = makeSparkSprite(palette.gold);
    const iceSprite = makeSparkSprite(palette.ice);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes: Flake[] = [];
    let motes: Mote[] = [];
    const sparks: Spark[] = Array.from({ length: maxSparks }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 6,
      rotation: 0,
      spin: 0,
      gravity: 50,
      drag: 1.6,
      ice: false,
    }));
    const ripples: Ripple[] = Array.from({ length: maxRipples }, () => ({
      active: false,
      x: 0,
      y: 0,
      life: 0,
      maxLife: 0.45,
      size: 52,
    }));

    let rafId = 0;
    let last = 0;
    let time = 0;

    const draw = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;

      // Ambient gold/ice dust behind the snow.
      for (const mote of motes) {
        const shimmer =
          0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * mote.twinkle + mote.phase));
        const size = mote.size * (0.82 + 0.18 * shimmer);
        const sprite = mote.ice ? iceSprite : goldSprite;
        ctx.globalAlpha = mote.alpha * shimmer;
        ctx.drawImage(sprite, mote.x - size / 2, mote.y - size / 2, size, size);
      }

      // Snowflakes share one pre-rendered sprite; only opacity changes per flake.
      for (const flake of flakes) {
        ctx.globalAlpha = flake.opacity;
        const size = flake.radius * 6.4;
        ctx.drawImage(
          flakeSprite,
          flake.x - size / 2,
          flake.y - size / 2,
          size,
          size
        );
      }

      // Expanding click ripples.
      for (const ripple of ripples) {
        if (!ripple.active) continue;
        const progress = 1 - ripple.life / ripple.maxLife;
        const radius = ripple.size * (0.25 + progress * 0.95);
        ctx.globalAlpha = (1 - progress) * 0.42;
        ctx.strokeStyle = goldStroke;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Pointer trail and click-burst stars.
      for (const spark of sparks) {
        if (!spark.active) continue;
        const progress = spark.life / spark.maxLife;
        const size = spark.size * (0.35 + 0.65 * progress);
        ctx.save();
        ctx.globalAlpha = Math.min(1, progress * 1.9) * 0.95;
        ctx.translate(spark.x, spark.y);
        ctx.rotate(spark.rotation);
        ctx.drawImage(
          spark.ice ? iceSprite : goldSprite,
          -size / 2,
          -size / 2,
          size,
          size
        );
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    const setup = () => {
      const newWidth = Math.max(canvas.clientWidth, 1);
      const newHeight = Math.max(canvas.clientHeight, 1);
      const oldWidth = width || newWidth;
      const oldHeight = height || newHeight;
      width = newWidth;
      height = newHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (flakes.length === 0) {
        flakes = createFlakes(width, height, flakeCount, compact, mode);
        motes = createMotes(width, height, moteCount);
      } else {
        const scaleX = width / oldWidth;
        const scaleY = height / oldHeight;
        for (const flake of flakes) {
          flake.x *= scaleX;
          flake.y *= scaleY;
        }
        for (const mote of motes) {
          mote.x *= scaleX;
          mote.y *= scaleY;
        }
      }
      // Paint immediately so the first frame is never blank if rAF is delayed.
      draw();
    };

    setup();
    const resizeObserver = new ResizeObserver(setup);
    resizeObserver.observe(canvas);

    if (!animated) {
      return () => {
        resizeObserver.disconnect();
      };
    }

    const pointer: Pointer = {
      x: 0,
      y: 0,
      vx: 0,
      lastX: 0,
      lastMove: 0,
      lastTime: 0,
      lastSpawnX: 0,
      lastSpawnY: 0,
      lastSpawnTime: 0,
    };
    const resetPointer = () => {
      pointer.vx = 0;
      pointer.lastMove = 0;
    };

    const spawnSpark = (
      x: number,
      y: number,
      angle: number,
      speed: number,
      size: number,
      life: number,
      gravity: number,
      drag: number,
      ice: boolean
    ) => {
      for (const spark of sparks) {
        if (spark.active) continue;
        spark.active = true;
        spark.x = x;
        spark.y = y;
        spark.vx = Math.cos(angle) * speed;
        spark.vy = Math.sin(angle) * speed;
        spark.life = life;
        spark.maxLife = life;
        spark.size = size;
        spark.rotation = Math.random() * Math.PI;
        spark.spin = (Math.random() - 0.5) * 5;
        spark.gravity = gravity;
        spark.drag = drag;
        spark.ice = ice;
        return;
      }
    };

    const spawnRipple = (x: number, y: number, size: number) => {
      for (const ripple of ripples) {
        if (ripple.active) continue;
        ripple.active = true;
        ripple.x = x;
        ripple.y = y;
        ripple.life = 0.45;
        ripple.maxLife = 0.45;
        ripple.size = size;
        return;
      }
    };

    const burst = (x: number, y: number, strength = 1) => {
      if (gentleBurst && compact) return;
      const count = Math.min(
        Math.round((compact ? 9 : 14) * strength),
        maxSparks
      );
      const scale = gentleBurst ? 0.45 : 1;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const speed = (34 + Math.random() * 92) * scale;
        spawnSpark(
          x,
          y,
          angle,
          speed,
          (4.5 + Math.random() * 6.5) * (gentleBurst ? 0.8 : 1),
          (0.55 + Math.random() * 0.65) * (gentleBurst ? 1.25 : 1),
          46,
          1.6,
          Math.random() < 0.22
        );
      }
      spawnRipple(
        x,
        y,
        (compact ? 38 : 56) * Math.min(Math.max(strength, 1), 1.4)
      );
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const now = performance.now();
      if (pointer.lastMove > 0) {
        const elapsed = Math.max((now - pointer.lastTime) / 1000, 0.008);
        const instant = clamp(
          (event.clientX - pointer.lastX) / elapsed,
          -2500,
          2500
        );
        pointer.vx += (instant - pointer.vx) * 0.3;
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.lastX = event.clientX;
      pointer.lastTime = now;
      pointer.lastMove = now;

      if (!interactive) return;

      const dx = event.clientX - pointer.lastSpawnX;
      const dy = event.clientY - pointer.lastSpawnY;
      if (
        now - pointer.lastSpawnTime > 32 &&
        dx * dx + dy * dy > 16 * 16
      ) {
        pointer.lastSpawnX = event.clientX;
        pointer.lastSpawnY = event.clientY;
        pointer.lastSpawnTime = now;
        spawnSpark(
          event.clientX + (Math.random() - 0.5) * 8,
          event.clientY + (Math.random() - 0.5) * 8,
          Math.random() * Math.PI * 2,
          8 + Math.random() * 18,
          4 + Math.random() * 5,
          0.45 + Math.random() * 0.45,
          8,
          2.2,
          Math.random() < 0.2
        );
      }
    };

    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) resetPointer();
    };

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return;
      if (isInteractiveTarget(event.target)) return;
      if (window.getSelection()?.toString()) return;
      burst(event.clientX, event.clientY);
    };

    const onBurstRequest = (event: Event) => {
      const detail = (event as CustomEvent<FestiveBurstDetail>).detail;
      if (
        !detail ||
        !Number.isFinite(detail.x) ||
        !Number.isFinite(detail.y)
      ) {
        return;
      }
      burst(detail.x, detail.y, detail.strength ?? 1.5);
    };

    const speedFactor = mode === "gentle" ? 0.38 : 1;
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;

      const nowMs = performance.now();
      const pointerActive =
        interactive && nowMs - pointer.lastMove < 100;
      if (!pointerActive) {
        pointer.vx *= Math.exp(-8 * dt);
      }

      // Ambient motes drift slowly upward and wrap around.
      for (const mote of motes) {
        mote.y -= mote.speed * dt * (mode === "gentle" ? 0.5 : 1);
        mote.x +=
          Math.sin(time * 0.35 + mote.phase) * mote.drift * dt;
        if (mote.y < -20) {
          mote.y = height + 20;
          mote.x = Math.random() * width;
        }
      }

      // Snow + pointer wake.
      for (const flake of flakes) {
        if (pointerActive) {
          const dx = flake.x - pointer.x;
          const dy = flake.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          const range = 150;
          if (distance < range) {
            const falloff = (1 - distance / range) ** 2;
            const radial = (dx / (distance || 1)) * 60;
            flake.pushVx +=
              (pointer.vx * 1.1 + radial) * falloff * dt * 3;
          }
        }
        flake.pushVx = clamp(
          flake.pushVx * Math.exp(-2.4 * dt),
          -320,
          320
        );

        const sway = Math.sin(time * 0.9 + flake.phase) * flake.sway;
        flake.x += (flake.drift + sway + flake.pushVx) * dt;
        flake.y += flake.speed * speedFactor * dt;

        if (flake.x < -12) flake.x = width + 12;
        else if (flake.x > width + 12) flake.x = -12;
        if (flake.y > height + 10) {
          flake.y = -10;
          flake.x = Math.random() * width;
          flake.pushVx = 0;
        }
      }

      // Interactive spark pool.
      for (const spark of sparks) {
        if (!spark.active) continue;
        spark.life -= dt;
        if (spark.life <= 0) {
          spark.active = false;
          continue;
        }
        spark.vy += spark.gravity * dt;
        const dragFactor = Math.exp(-spark.drag * dt);
        spark.vx *= dragFactor;
        spark.vy *= dragFactor;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.rotation += spark.spin * dt;
      }

      for (const ripple of ripples) {
        if (!ripple.active) continue;
        ripple.life -= dt;
        if (ripple.life <= 0) ripple.active = false;
      }

      draw();
      rafId = requestAnimationFrame(frame);
    };

    last = performance.now();
    rafId = requestAnimationFrame(frame);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerOut);
    window.addEventListener("blur", resetPointer);
    window.addEventListener("click", onClick, { passive: true });
    window.addEventListener(FESTIVE_BURST_EVENT, onBurstRequest);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", resetPointer);
      window.removeEventListener("click", onClick);
      window.removeEventListener(FESTIVE_BURST_EVENT, onBurstRequest);
    };
  }, [mode, compact, dark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="FestiveCanvas"
      className="pointer-events-none block h-full w-full"
    />
  );
}
