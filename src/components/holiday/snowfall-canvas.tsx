"use client";

import * as React from "react";

export type SnowMode = "full" | "gentle" | "static";

type Snowflake = {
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

type SnowPointer = {
  x: number;
  y: number;
  vx: number;
  lastX: number;
  lastMove: number;
  lastTime: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function createFlakes(
  width: number,
  height: number,
  count: number,
  compact: boolean,
  mode: SnowMode
): Snowflake[] {
  const maxRadius = compact ? 2.2 : 2.6;
  const gentle = mode === "gentle";
  return Array.from({ length: count }, () => {
    const depth = 0.45 + Math.random() * 0.55;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius: (0.6 + Math.random() * (maxRadius - 0.6)) * depth,
      speed:
        (gentle ? 9 + Math.random() * 14 : 18 + Math.random() * 42) *
        (0.6 + depth * 0.5),
      drift: (Math.random() - 0.5) * (gentle ? 4 : 14),
      sway: 3 + Math.random() * 12,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.35 + Math.random() * 0.5,
      pushVx: 0,
    };
  });
}

/**
 * One Canvas 2D loop for the snowfall. DPR-aware, pauses with the parent,
 * reacts to pointer movement with a soft wake, and has a static mode for
 * reduced-motion visitors so snow is still visible without animation.
 */
export function SnowfallCanvas({
  mode,
  compact,
  color,
}: {
  mode: SnowMode;
  compact: boolean;
  color: string;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animated = mode !== "static";
    const count =
      mode === "static"
        ? compact
          ? 24
          : 44
        : mode === "gentle"
          ? compact
            ? 24
            : 40
          : compact
            ? 46
            : 104;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes: Snowflake[] = [];
    let rafId = 0;
    let last = 0;
    let time = 0;

    const draw = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = `rgb(${color})`;
      for (const flake of flakes) {
        ctx.globalAlpha = flake.opacity;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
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
        flakes = createFlakes(width, height, count, compact, mode);
      } else {
        const scaleX = width / oldWidth;
        const scaleY = height / oldHeight;
        for (const flake of flakes) {
          flake.x *= scaleX;
          flake.y *= scaleY;
        }
      }
      // Paint immediately so the first frame is never blank if rAF is delayed.
      draw();
    };

    setup();
    const resizeObserver = new ResizeObserver(() => setup());
    resizeObserver.observe(canvas);

    const pointer: SnowPointer = {
      x: 0,
      y: 0,
      vx: 0,
      lastX: 0,
      lastMove: 0,
      lastTime: 0,
    };
    const resetPointer = () => {
      pointer.vx = 0;
      pointer.lastMove = 0;
    };
    const onPointerMove = (event: PointerEvent) => {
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
    };

    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) resetPointer();
    };

    if (animated) {
      const speedFactor = mode === "gentle" ? 0.4 : 1;
      const frame = (now: number) => {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        time += dt;

        const nowMs = performance.now();
        const pointerActive =
          mode === "full" && nowMs - pointer.lastMove < 100;
        if (!pointerActive) {
          pointer.vx *= Math.exp(-8 * dt);
        }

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

        draw();
        rafId = requestAnimationFrame(frame);
      };

      last = performance.now();
      rafId = requestAnimationFrame(frame);
      if (mode === "full") {
        window.addEventListener("pointermove", onPointerMove, {
          passive: true,
        });
        window.addEventListener("pointerout", onPointerOut);
        window.addEventListener("blur", resetPointer);
      }
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", resetPointer);
    };
  }, [mode, compact, color]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="SnowfallCanvas"
      className="pointer-events-none block h-full w-full"
    />
  );
}
