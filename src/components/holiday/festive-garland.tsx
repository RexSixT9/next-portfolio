"use client";

import * as React from "react";

const HEIGHT = 116;
const FIXED_DT = 1 / 60;
const GRAVITY = 600;
const CONSTRAINT_PASSES = 48;

/** Vertical proportions per breakpoint. Mobile stays above the navbar logo. */
const DESKTOP_METRICS = {
  anchorY: 14,
  sag: 28,
  segments: 12,
  bulbLength: 17,
  baubleLength: 20,
};
const MOBILE_METRICS = {
  anchorY: 6,
  sag: 6,
  segments: 8,
  bulbLength: 13,
  baubleLength: 14,
};

type BulbTone = { glass: string; edge: string; glow: string };

const BULB_TONES: BulbTone[] = [
  { glass: "#fef3c7", edge: "#fbbf24", glow: "253, 230, 138" }, // warm gold
  { glass: "#fecdd3", edge: "#fb7185", glow: "251, 113, 133" }, // muted rose
  { glass: "#bbf7d0", edge: "#4ade80", glow: "134, 239, 172" }, // pine green
];

const BAUBLE_TONES = [
  { glass: "#f7d48b", edge: "#b45309" }, // champagne
  { glass: "#fca5a5", edge: "#9f1239" }, // cranberry
  { glass: "#86efac", edge: "#166534" }, // forest
];

type NodeSpec = { x: number; y: number; pinned: boolean };

type SwagSpec = {
  nodes: NodeSpec[];
  rest: number[];
};

type OrnamentSpec = {
  kind: "bulb" | "bauble";
  swag: number;
  seg: number;
  t: number;
  length: number;
  theta: number;
  phase: number;
  tone: number;
  delay: number;
  pivotX: number;
  pivotY: number;
};

type Layout = {
  width: number;
  desktop: boolean;
  swags: SwagSpec[];
  anchors: { x: number; y: number }[];
  ornaments: OrnamentSpec[];
  paths: string[];
};

type SimNode = { x: number; y: number; px: number; py: number; pinned: boolean };
type SimSwag = { nodes: SimNode[]; rest: number[] };
type SimOrnament = {
  spec: OrnamentSpec;
  theta: number;
  omega: number;
  prevPivotX: number;
  prevPivotVx: number;
};
type Sim = { swags: SimSwag[]; ornaments: SimOrnament[] };

type PointerState = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  lastMove: number;
  lastClientX: number;
  lastClientY: number;
  lastTime: number;
  inZone: boolean;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Smooth cubic path through rope nodes (Catmull-Rom → Bezier per swag). */
function smoothPath(nodes: { x: number; y: number }[]) {
  if (nodes.length < 2) return "";
  let d = `M${nodes[0].x.toFixed(1)} ${nodes[0].y.toFixed(1)}`;
  for (let i = 0; i < nodes.length - 1; i++) {
    const p0 = nodes[i - 1] ?? nodes[i];
    const p1 = nodes[i];
    const p2 = nodes[i + 1];
    const p3 = nodes[i + 2] ?? nodes[i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += `C${cp1x.toFixed(1)} ${cp1y.toFixed(1)},${cp2x.toFixed(1)} ${cp2y.toFixed(1)},${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function cumulativeLengths(nodes: NodeSpec[]) {
  const cumulative = [0];
  for (let i = 1; i < nodes.length; i++) {
    cumulative.push(
      cumulative[i - 1] +
        Math.hypot(nodes[i].x - nodes[i - 1].x, nodes[i].y - nodes[i - 1].y)
    );
  }
  return cumulative;
}

function solveConstraints(swags: SimSwag[], iterations: number) {
  for (let iter = 0; iter < iterations; iter++) {
    for (const swag of swags) {
      const { nodes, rest } = swag;
      for (let i = 0; i < rest.length; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.0001;
        const diff = (dist - rest[i]) / dist;
        if (a.pinned && b.pinned) continue;
        if (a.pinned) {
          b.x -= dx * diff;
          b.y -= dy * diff;
        } else if (b.pinned) {
          a.x += dx * diff;
          a.y += dy * diff;
        } else {
          dx *= 0.5 * diff;
          dy *= 0.5 * diff;
          a.x += dx;
          a.y += dy;
          b.x -= dx;
          b.y -= dy;
        }
      }
    }
  }
}

/** Pre-settles a roped swag under gravity so static and animated renders match. */
function settleSwag(swag: SimSwag) {
  const dt = FIXED_DT;
  for (let step = 0; step < 120; step++) {
    for (let k = 1; k < swag.nodes.length - 1; k++) {
      const node = swag.nodes[k];
      const vx = (node.x - node.px) * 0.994;
      const vy = (node.y - node.py) * 0.994;
      node.px = node.x;
      node.py = node.y;
      node.x += vx;
      node.y += vy + GRAVITY * dt * dt;
    }
    solveConstraints([swag], CONSTRAINT_PASSES);
  }
}

/**
 * Exact catenary for a rope pinned at two points with a given sag: solving
 * `a * (cosh(span / 2a) - 1) = sag` gives the curve and its true arc length,
 * so the simulated rope starts at rest with no visible drop-in.
 */
function catenary(span: number, sag: number) {
  let lo = span * 0.0001;
  let hi = span * 1000;
  for (let i = 0; i < 60; i++) {
    const mid = Math.sqrt(lo * hi);
    if (mid * (Math.cosh(span / (2 * mid)) - 1) > sag) lo = mid;
    else hi = mid;
  }
  const a = Math.sqrt(lo * hi);
  return { a, length: 2 * a * Math.sinh(span / (2 * a)) };
}

/**
 * Builds swags with anchors inset from the viewport edges (so anchor rings are
 * never half-clipped) and places every ornament by arc length along its swag.
 */
function buildLayout(width: number, desktop: boolean): Layout {
  const { anchorY, sag, segments, bulbLength, baubleLength } = desktop
    ? DESKTOP_METRICS
    : MOBILE_METRICS;
  const inset = desktop ? 26 : 14;
  const swagCount = desktop ? 3 : 1;
  const usable = Math.max(width - inset * 2, 80);
  const swagWidth = usable / swagCount;

  const anchors = Array.from({ length: swagCount + 1 }, (_, i) => ({
    x: inset + i * swagWidth,
    y: anchorY,
  }));

  const swags: SwagSpec[] = [];
  const ornaments: OrnamentSpec[] = [];
  const bulbsPerSwag = 8;
  let bulbIndex = 0;

  for (let s = 0; s < swagCount; s++) {
    const x0 = anchors[s].x;
    const x1 = anchors[s + 1].x;
    const span = x1 - x0;
    const { a, length } = catenary(span, sag);
    const midX = (x0 + x1) / 2;
    const edge = a * Math.cosh(span / (2 * a));
    const nodes: NodeSpec[] = Array.from({ length: segments + 1 }, (_, k) => {
      const x = x0 + span * (k / segments);
      return {
        x,
        y: anchorY + edge - a * Math.cosh((x - midX) / a),
        pinned: k === 0 || k === segments,
      };
    });
    const rest = Array.from({ length: segments }, () => length / segments);
    const settledSwag: SimSwag = {
      nodes: nodes.map((node) => ({
        x: node.x,
        y: node.y,
        px: node.x,
        py: node.y,
        pinned: node.pinned,
      })),
      rest,
    };
    settleSwag(settledSwag);
    const settledNodes: NodeSpec[] = settledSwag.nodes.map((node, i) => ({
      x: node.x,
      y: node.y,
      pinned: nodes[i].pinned,
    }));
    swags.push({ nodes: settledNodes, rest });

    const cumulative = cumulativeLengths(settledNodes);
    const total = cumulative[cumulative.length - 1];
    const locate = (fraction: number) => {
      const target = total * fraction;
      let seg = 0;
      while (seg < rest.length - 1 && cumulative[seg + 1] < target) seg++;
      const span = cumulative[seg + 1] - cumulative[seg] || 1;
      const t = clamp((target - cumulative[seg]) / span, 0, 1);
      const a = settledNodes[seg];
      const b = settledNodes[seg + 1];
      return {
        seg,
        t,
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
    };

    for (let j = 0; j < bulbsPerSwag; j++) {
      const loc = locate((j + 0.5) / bulbsPerSwag);
      const pattern = bulbIndex % 4;
      const tone = pattern === 1 ? 1 : pattern === 3 ? 2 : 0;
      ornaments.push({
        kind: "bulb",
        swag: s,
        seg: loc.seg,
        t: loc.t,
        length: bulbLength,
        theta: j % 2 === 0 ? 0.022 : -0.022,
        phase: bulbIndex * 1.31 + s * 0.7,
        tone,
        delay: Number(((bulbIndex * 0.37) % 3.2).toFixed(2)),
        pivotX: loc.x,
        pivotY: loc.y,
      });
      bulbIndex++;
    }

    const center = locate(0.5);
    ornaments.push({
      kind: "bauble",
      swag: s,
      seg: center.seg,
      t: center.t,
      length: baubleLength,
      theta: 0,
      phase: s * 2.1 + 0.5,
      tone: s % BAUBLE_TONES.length,
      delay: 0,
      pivotX: center.x,
      pivotY: center.y,
    });
  }

  return {
    width,
    desktop,
    swags,
    anchors,
    ornaments,
    paths: swags.map((swag) => smoothPath(swag.nodes)),
  };
}

function ornamentPivot(swag: SimSwag, spec: OrnamentSpec) {
  const a = swag.nodes[spec.seg];
  const b = swag.nodes[spec.seg + 1];
  return {
    x: a.x + (b.x - a.x) * spec.t,
    y: a.y + (b.y - a.y) * spec.t,
  };
}

function createSim(layout: Layout): Sim {
  const swags: SimSwag[] = layout.swags.map((swag) => ({
    nodes: swag.nodes.map((node) => ({
      x: node.x,
      y: node.y,
      px: node.x,
      py: node.y,
      pinned: node.pinned,
    })),
    rest: swag.rest,
  }));
  const ornaments: SimOrnament[] = layout.ornaments.map((spec) => {
    const pivot = ornamentPivot(swags[spec.swag], spec);
    return {
      spec,
      theta: spec.theta,
      omega: 0,
      prevPivotX: pivot.x,
      prevPivotVx: 0,
    };
  });
  return { swags, ornaments };
}

function stepSim(
  sim: Sim,
  dt: number,
  time: number,
  pointer: PointerState | null,
  desktop: boolean
) {
  const windScale = desktop ? 1 : 0.82;
  const pointerFresh =
    pointer && pointer.inZone && performance.now() - pointer.lastMove < 120
      ? pointer
      : null;

  for (let s = 0; s < sim.swags.length; s++) {
    const { nodes } = sim.swags[s];
    const phase = s * 1.7 + 0.4;
    for (let k = 1; k < nodes.length - 1; k++) {
      const node = nodes[k];
      const rel = k / (nodes.length - 1);
      const spanWeight = 0.5 + 0.5 * Math.sin(Math.PI * rel);
      const wind =
        windScale *
        spanWeight *
        (Math.sin(time * 0.85 + phase) * 150 +
          Math.sin(time * 1.9 + phase * 1.7) * 55);
      const vx = (node.x - node.px) * 0.994;
      const vy = (node.y - node.py) * 0.994;
      node.px = node.x;
      node.py = node.y;
      node.x += vx + wind * dt * dt;
      node.y += vy + GRAVITY * dt * dt;

      if (pointerFresh) {
        const radius = 170;
        const adx = Math.abs(node.x - pointerFresh.x);
        if (adx < radius) {
          const weight = (1 - adx / radius) ** 2;
          node.px -= (pointerFresh.vx / 60) * 0.12 * weight;
          node.py -= (pointerFresh.vy / 60) * 0.03 * weight;
        }
      }
    }
  }

  // Constraint passes: keep every rope segment at its rest length.
  solveConstraints(sim.swags, CONSTRAINT_PASSES);

  if (pointer) {
    pointer.vx *= Math.exp(-9 * dt);
    pointer.vy *= Math.exp(-9 * dt);
  }

  // Secondary pendulum motion for each hanging ornament.
  for (const ornament of sim.ornaments) {
    const swag = sim.swags[ornament.spec.swag];
    const pivot = ornamentPivot(swag, ornament.spec);
    const pivotVx = (pivot.x - ornament.prevPivotX) / dt;
    const pivotAx = clamp(
      (pivotVx - ornament.prevPivotVx) / dt,
      -2200,
      2200
    );
    ornament.prevPivotX = pivot.x;
    ornament.prevPivotVx = pivotVx;

    const length = ornament.spec.length;
    const breeze = Math.sin(time * 1.25 + ornament.spec.phase) * 0.18;
    const accel =
      -(GRAVITY / length) * Math.sin(ornament.theta) -
      (pivotAx / length) * Math.cos(ornament.theta) * 0.4 +
      breeze;
    ornament.omega =
      (ornament.omega + accel * dt) * Math.exp(-3.2 * dt);
    ornament.theta = clamp(
      ornament.theta + ornament.omega * dt,
      -0.6,
      0.6
    );
  }
}

function Bulb({ spec }: { spec: OrnamentSpec }) {
  const tone = BULB_TONES[spec.tone % BULB_TONES.length];
  return (
    <span
      className="absolute left-0 top-0 flex flex-col items-center"
      style={{ transform: "translateX(-50%)" }}
    >
      <span className="block h-[6px] w-px bg-muted-foreground/55" />
      <span className="block h-[5px] w-2 rounded-[2px] border border-foreground/20 bg-muted-foreground/75" />
      <span
        className="festive-twinkle relative mt-px flex items-center justify-center"
        style={{ animationDelay: `${spec.delay}s` }}
      >
        <span
          className="festive-glow absolute -inset-[7px] rounded-full"
          style={{
            background: `radial-gradient(circle, rgba(${tone.glow}, 0.5) 0%, rgba(${tone.glow}, 0) 70%)`,
            animationDelay: `${spec.delay}s`,
          }}
        />
        <span
          className="relative block size-[10px] rounded-full border border-foreground/15"
          style={{
            background: `radial-gradient(circle at 35% 30%, #ffffff 0%, ${tone.glass} 45%, ${tone.edge} 100%)`,
            boxShadow: `0 0 6px rgba(${tone.glow}, 0.7)`,
          }}
        />
      </span>
    </span>
  );
}

function Bauble({ spec }: { spec: OrnamentSpec }) {
  const tone = BAUBLE_TONES[spec.tone % BAUBLE_TONES.length];
  return (
    <span
      className="absolute left-0 top-0 flex flex-col items-center"
      style={{ transform: "translateX(-50%)" }}
    >
      <span className="block h-[7px] w-px bg-muted-foreground/55" />
      <span className="block h-[5px] w-[7px] rounded-[2px] border border-foreground/25 bg-muted-foreground/80" />
      <span
        className="relative -mt-px block size-[18px] rounded-full border border-foreground/25"
        style={{
          background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95) 0%, ${tone.glass} 40%, ${tone.edge} 100%)`,
          boxShadow:
            "inset -3px -4px 6px rgba(0,0,0,0.16), 0 3px 8px -2px rgba(0,0,0,0.2)",
        }}
      >
        <span className="absolute left-[4px] top-[4px] block size-[4px] rounded-full bg-white/70" />
        <span className="absolute bottom-[3px] right-[3px] block size-[3px] rounded-full bg-white/20" />
      </span>
    </span>
  );
}

/**
 * Interactive festive garland: a Verlet rope with pinned hooks, arc-length
 * spaced bulbs, heavier baubles and damped pendulum motion. Airflow from the
 * pointer and taps on the wire transfer impulses into the rope, so lights and
 * ornaments swing and settle naturally. Under reduced motion (without an
 * explicit festive toggle) it renders the same static scene with no loop.
 */
export function FestiveGarland({ animated }: { animated: boolean }) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const pathRefs = React.useRef<(SVGPathElement | null)[]>([]);
  const ornamentRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [metrics, setMetrics] = React.useState<{
    width: number;
    desktop: boolean;
  } | null>(null);

  React.useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const query = window.matchMedia("(min-width: 640px)");
    const update = () => {
      const width = Math.round(el.clientWidth);
      const desktop = query.matches;
      setMetrics((prev) =>
        prev && prev.width === width && prev.desktop === desktop
          ? prev
          : { width, desktop }
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    query.addEventListener("change", update);
    return () => {
      observer.disconnect();
      query.removeEventListener("change", update);
    };
  }, []);

  const layout = React.useMemo(
    () =>
      metrics && metrics.width > 0
        ? buildLayout(metrics.width, metrics.desktop)
        : null,
    [metrics]
  );

  React.useLayoutEffect(() => {
    if (!layout || !animated) return;
    const container = containerRef.current;
    if (!container) return;

    const sim = createSim(layout);

    const applyFrame = () => {
      for (let s = 0; s < sim.swags.length; s++) {
        const pathEl = pathRefs.current[s];
        if (pathEl) pathEl.setAttribute("d", smoothPath(sim.swags[s].nodes));
      }
      for (let i = 0; i < sim.ornaments.length; i++) {
        const ornament = sim.ornaments[i];
        const el = ornamentRefs.current[i];
        if (!el) continue;
        const pivot = ornamentPivot(
          sim.swags[ornament.spec.swag],
          ornament.spec
        );
        el.style.transform = `translate3d(${pivot.x.toFixed(2)}px, ${pivot.y.toFixed(2)}px, 0) rotate(${ornament.theta.toFixed(4)}rad)`;
      }
    };
    applyFrame();

    const pointer: PointerState = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      lastMove: 0,
      lastClientX: 0,
      lastClientY: 0,
      lastTime: 0,
      inZone: false,
    };
    const resetPointer = () => {
      pointer.inZone = false;
      pointer.vx = 0;
      pointer.vy = 0;
      pointer.lastMove = 0;
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const now = performance.now();
      if (pointer.lastMove > 0) {
        const elapsed = Math.max((now - pointer.lastTime) / 1000, 0.008);
        const vx = (event.clientX - pointer.lastClientX) / elapsed;
        const vy = (event.clientY - pointer.lastClientY) / elapsed;
        pointer.vx = clamp(
          pointer.vx + (vx - pointer.vx) * 0.55,
          -5000,
          5000
        );
        pointer.vy = clamp(
          pointer.vy + (vy - pointer.vy) * 0.55,
          -4000,
          4000
        );
      }
      pointer.x = x;
      pointer.y = y;
      pointer.lastClientX = event.clientX;
      pointer.lastClientY = event.clientY;
      pointer.lastTime = now;
      pointer.lastMove = now;
      pointer.inZone = y >= -20 && y <= 150;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (y < -10 || y > 130) return;
      for (const swag of sim.swags) {
        for (const node of swag.nodes) {
          if (node.pinned) continue;
          const adx = Math.abs(node.x - x);
          if (adx < 110) {
            const weight = (1 - adx / 110) ** 2;
            node.py -= 2.3 * weight;
          }
        }
      }
    };

    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) resetPointer();
    };

    let rafId = 0;
    let last = performance.now();
    let acc = 0;
    let time = 0;

    const frame = (now: number) => {
      const elapsed = Math.min((now - last) / 1000, 0.05);
      last = now;
      acc += elapsed;
      let steps = 0;
      while (acc >= FIXED_DT && steps < 3) {
        time += FIXED_DT;
        stepSim(sim, FIXED_DT, time, pointer, layout.desktop);
        acc -= FIXED_DT;
        steps++;
      }
      if (steps === 3) acc = 0;
      applyFrame();
      rafId = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        last = performance.now();
        acc = 0;
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerout", onPointerOut);
    window.addEventListener("blur", resetPointer);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", resetPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [layout, animated]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 select-none"
      style={{ height: HEIGHT }}
    >
      {layout && (
        <>
          <svg
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox={`0 0 ${layout.width} ${HEIGHT}`}
            fill="none"
            aria-hidden="true"
          >
            {layout.swags.map((_, i) => (
              <path
                key={i}
                ref={(el) => {
                  pathRefs.current[i] = el;
                }}
                d={layout.paths[i]}
                stroke="var(--muted-foreground)"
                strokeWidth="1.4"
                strokeLinecap="round"
                opacity="0.55"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>

          {layout.anchors.map((anchor, i) => (
            <span
              key={i}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: anchor.x, top: anchor.y }}
            >
              <span className="block size-2.5 rounded-full border border-muted-foreground/50 bg-background shadow-sm" />
              <span className="absolute inset-1 block rounded-full bg-muted-foreground/75" />
            </span>
          ))}

          {layout.ornaments.map((ornament, i) => (
            <span
              key={i}
              ref={(el) => {
                ornamentRefs.current[i] = el;
              }}
              className="absolute left-0 top-0"
              style={{
                transform: `translate3d(${ornament.pivotX.toFixed(1)}px, ${ornament.pivotY.toFixed(1)}px, 0) rotate(${ornament.theta}rad)`,
                transformOrigin: "0 0",
              }}
            >
              {ornament.kind === "bulb" ? (
                <Bulb spec={ornament} />
              ) : (
                <Bauble spec={ornament} />
              )}
            </span>
          ))}
        </>
      )}
    </div>
  );
}
