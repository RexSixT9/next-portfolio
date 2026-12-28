"use client";

import * as React from "react";

const HEIGHT = 116;
const SUBSTEP_DT = 1 / 120;
const MAX_SUBSTEPS = 6;
const GRAVITY = 600;
const CONSTRAINT_PASSES = 24;

/**
 * Layout tiers chosen from the container width. Anchor insets keep the hook
 * rings fully visible; the compact mobile swag sits above the navbar logo.
 */
const TIERS = [
  {
    anchorY: 6,
    sag: 6,
    segments: 8,
    bulbLength: 13,
    inset: 14,
    swags: 1,
    spacing: 50,
    gustRadius: 96,
    pluckRadius: 96,
    grabRadius: 30,
  },
  {
    anchorY: 10,
    sag: 16,
    segments: 10,
    bulbLength: 15,
    inset: 20,
    swags: 2,
    spacing: 54,
    gustRadius: 130,
    pluckRadius: 130,
    grabRadius: 38,
  },
  {
    anchorY: 14,
    sag: 28,
    segments: 12,
    bulbLength: 17,
    inset: 26,
    swags: 3,
    spacing: 60,
    gustRadius: 170,
    pluckRadius: 170,
    grabRadius: 46,
  },
] as const;

type BulbTone = { glass: string; edge: string; glow: string };

/** New Year palette: champagne gold, icy blue and warm ivory. */
const BULB_TONES: BulbTone[] = [
  { glass: "#fef3c7", edge: "#fbbf24", glow: "253, 230, 138" },
  { glass: "#dbeafe", edge: "#60a5fa", glow: "147, 197, 253" },
  { glass: "#fff7ed", edge: "#fdba74", glow: "254, 215, 170" },
];

type Point = { x: number; y: number };

type NodeSpec = Point & { pinned: boolean };

type SwagSpec = {
  nodes: NodeSpec[];
  rest: number[];
};

type OrnamentSpec = {
  swag: number;
  /** Bezier segment index on the drawn wire. */
  seg: number;
  /** Parameter within that Bezier segment (0–1). */
  u: number;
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
  tier: number;
  swags: SwagSpec[];
  anchors: Point[];
  ornaments: OrnamentSpec[];
  paths: string[];
};

type SimNode = Point & { px: number; py: number; pinned: boolean };
type SimSwag = { nodes: SimNode[]; rest: number[] };
type SimOrnament = {
  spec: OrnamentSpec;
  theta: number;
  omega: number;
  prevX: number;
  prevY: number;
  prevVx: number;
  prevVy: number;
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

type Grab = { swag: number; node: number; offsetX: number; offsetY: number };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Cubic Bezier control points for the Catmull-Rom segment between i and i+1. */
function segmentControls(nodes: readonly { x: number; y: number }[], seg: number) {
  const p1 = nodes[seg];
  const p2 = nodes[seg + 1];
  const p0 = nodes[seg - 1] ?? p1;
  const p3 = nodes[seg + 2] ?? p2;
  return {
    p1,
    p2,
    cp1x: p1.x + (p2.x - p0.x) / 6,
    cp1y: p1.y + (p2.y - p0.y) / 6,
    cp2x: p2.x - (p3.x - p1.x) / 6,
    cp2y: p2.y - (p3.y - p1.y) / 6,
  };
}

/** Smooth cubic path through rope nodes (Catmull-Rom → Bezier per swag). */
function smoothPath(nodes: readonly { x: number; y: number }[]) {
  if (nodes.length < 2) return "";
  let d = `M${nodes[0].x.toFixed(1)} ${nodes[0].y.toFixed(1)}`;
  for (let i = 0; i < nodes.length - 1; i++) {
    const { p2, cp1x, cp1y, cp2x, cp2y } = segmentControls(nodes, i);
    d += `C${cp1x.toFixed(1)} ${cp1y.toFixed(1)},${cp2x.toFixed(1)} ${cp2y.toFixed(1)},${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/** Point on the same Catmull-Rom curve that `smoothPath` draws. */
function curvePoint(nodes: readonly { x: number; y: number }[], seg: number, u: number) {
  const { p1, p2, cp1x, cp1y, cp2x, cp2y } = segmentControls(nodes, seg);
  const v = 1 - u;
  const a = v * v * v;
  const b = 3 * v * v * u;
  const c = 3 * v * u * u;
  const d = u * u * u;
  return {
    x: a * p1.x + b * cp1x + c * cp2x + d * p2.x,
    y: a * p1.y + b * cp1y + c * cp2y + d * p2.y,
  };
}

function solveConstraints(swags: SimSwag[], iterations: number) {
  for (let iter = 0; iter < iterations; iter++) {
    for (const swag of swags) {
      const { nodes, rest } = swag;
      for (let i = 0; i < rest.length; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        if (a.pinned && b.pinned) continue;
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.0001;
        const diff = (dist - rest[i]) / dist;
        if (a.pinned) {
          dx *= diff;
          dy *= diff;
          b.x -= dx;
          b.y -= dy;
        } else if (b.pinned) {
          dx *= diff;
          dy *= diff;
          a.x += dx;
          a.y += dy;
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

/** Pre-settles a rope under gravity at the runtime timestep for a seamless start. */
function settleSwag(swag: SimSwag) {
  const dt2 = SUBSTEP_DT * SUBSTEP_DT;
  for (let step = 0; step < 360; step++) {
    for (let k = 1; k < swag.nodes.length - 1; k++) {
      const node = swag.nodes[k];
      const vx = (node.x - node.px) * 0.997;
      const vy = (node.y - node.py) * 0.997;
      node.px = node.x;
      node.py = node.y;
      node.x += vx;
      node.y += vy + GRAVITY * dt2;
    }
    solveConstraints([swag], CONSTRAINT_PASSES);
  }
}

/**
 * Exact catenary for a rope pinned at two points with a given sag: solving
 * `a * (cosh(span / 2a) - 1) = sag` gives the curve and its true arc length.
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

type CurveSample = Point & { seg: number; u: number; len: number };

/** Arc-length table sampled from the drawn Bezier curve itself. */
function buildCurveTable(nodes: readonly NodeSpec[]) {
  const samples: CurveSample[] = [];
  let len = 0;
  let prev = { x: nodes[0].x, y: nodes[0].y };
  samples.push({ seg: 0, u: 0, x: prev.x, y: prev.y, len: 0 });
  const sub = 16;
  for (let seg = 0; seg < nodes.length - 1; seg++) {
    for (let k = 1; k <= sub; k++) {
      const u = k / sub;
      const p = curvePoint(nodes, seg, u);
      len += Math.hypot(p.x - prev.x, p.y - prev.y);
      samples.push({ seg, u, x: p.x, y: p.y, len });
      prev = p;
    }
  }
  return { samples, total: len };
}

/** Locates the Bezier segment + parameter at a fraction of total arc length. */
function locateOnCurve(
  table: { samples: CurveSample[]; total: number },
  fraction: number
) {
  const target = table.total * fraction;
  const { samples } = table;
  let lo = 0;
  let hi = samples.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].len < target) lo = mid;
    else hi = mid;
  }
  const a = samples[lo];
  const b = samples[hi];
  const span = b.len - a.len || 1;
  const f = clamp((target - a.len) / span, 0, 1);
  if (a.seg === b.seg) {
    return { seg: a.seg, u: a.u + (b.u - a.u) * f };
  }
  return { seg: b.seg, u: b.u * f };
}

function tierForWidth(width: number) {
  if (width >= 1024) return 2;
  if (width >= 640) return 1;
  return 0;
}

/**
 * Builds evenly balanced swags: anchors inset from the viewport edges, uniform
 * bulbs spaced by arc length on the drawn wire, and mirrored counts per swag.
 */
function buildLayout(width: number, tier: number): Layout {
  const metrics = TIERS[tier];
  const { anchorY, sag, segments, bulbLength, inset, swags: swagCount } = metrics;
  const usable = Math.max(width - inset * 2, 80);
  const swagWidth = usable / swagCount;

  const anchors = Array.from({ length: swagCount + 1 }, (_, i) => ({
    x: inset + i * swagWidth,
    y: anchorY,
  }));

  const bulbCount = clamp(Math.round(swagWidth / metrics.spacing), 3, 11);
  const swags: SwagSpec[] = [];
  const ornaments: OrnamentSpec[] = [];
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

    const table = buildCurveTable(settledNodes);
    for (let j = 0; j < bulbCount; j++) {
      // Even margins at the hooks keep bulbs symmetric about each swag center.
      const fraction = (j + 1) / (bulbCount + 1);
      const loc = locateOnCurve(table, fraction);
      const pivot = curvePoint(settledNodes, loc.seg, loc.u);
      ornaments.push({
        swag: s,
        seg: loc.seg,
        u: loc.u,
        length: bulbLength,
        theta: 0,
        phase: bulbIndex * 1.31 + s * 0.7,
        tone: (j + s * 2) % BULB_TONES.length,
        delay: Number(((bulbIndex * 0.37) % 3.2).toFixed(2)),
        pivotX: pivot.x,
        pivotY: pivot.y,
      });
      bulbIndex++;
    }
  }

  return {
    width,
    tier,
    swags,
    anchors,
    ornaments,
    paths: swags.map((swag) => smoothPath(swag.nodes)),
  };
}

function ornamentPivot(swag: SimSwag, spec: OrnamentSpec) {
  return curvePoint(swag.nodes, spec.seg, spec.u);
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
  const ornaments: SimOrnament[] = layout.ornaments.map((spec) => ({
    spec,
    theta: spec.theta,
    omega: 0,
    prevX: spec.pivotX,
    prevY: spec.pivotY,
    prevVx: 0,
    prevVy: 0,
  }));
  return { swags, ornaments };
}

function stepSim(
  sim: Sim,
  dt: number,
  time: number,
  pointer: PointerState,
  layout: Layout,
  grab: Grab | null,
  gentle: boolean
) {
  const metrics = TIERS[layout.tier];
  const windScale = (layout.tier === 2 ? 1 : layout.tier === 1 ? 0.85 : 0.62) *
    (gentle ? 0.4 : 1);
  const gustScale = gentle ? 0.3 : 1;
  const dt2 = dt * dt;
  const now = performance.now();
  const gusting = pointer.inZone && now - pointer.lastMove < 140;
  const gustDx = pointer.vx * 0.055 * gustScale * dt;
  const gustDy = pointer.vy * 0.03 * gustScale * dt;
  const gustR2 = metrics.gustRadius * metrics.gustRadius;

  if (grab) {
    const node = sim.swags[grab.swag].nodes[grab.node];
    node.x = clamp(pointer.x + grab.offsetX, 0, layout.width);
    node.y = clamp(pointer.y + grab.offsetY, 0, HEIGHT - 6);
  }

  for (let s = 0; s < sim.swags.length; s++) {
    const { nodes } = sim.swags[s];
    const phase = s * 1.7 + 0.4;
    for (let k = 1; k < nodes.length - 1; k++) {
      const node = nodes[k];
      if (node.pinned) continue;
      const rel = k / (nodes.length - 1);
      const spanWeight = 0.5 + 0.5 * Math.sin(Math.PI * rel);
      // Phase-shifted waves travel along the wire for a coherent sway.
      const wind =
        windScale *
        spanWeight *
        (Math.sin(time * 0.85 - rel * 1.3 + phase) * 150 +
          Math.sin(time * 1.9 - rel * 2.4 + phase * 1.7) * 55);
      const vx = (node.x - node.px) * 0.997;
      const vy = (node.y - node.py) * 0.997;
      const speed = Math.hypot(vx, vy);
      const drag = 1 - Math.min(speed * 0.012, 0.08);
      node.px = node.x;
      node.py = node.y;
      node.x += vx * drag + wind * dt2;
      node.y += vy * drag + GRAVITY * dt2;

      if (gusting) {
        const dx = node.x - pointer.x;
        const dy = node.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < gustR2) {
          const falloff = 1 - Math.sqrt(d2) / metrics.gustRadius;
          const weight = falloff * falloff;
          node.px -= gustDx * weight;
          node.py -= gustDy * weight;
        }
      }
    }
  }

  solveConstraints(sim.swags, CONSTRAINT_PASSES);

  pointer.vx *= Math.exp(-7 * dt);
  pointer.vy *= Math.exp(-7 * dt);

  // Damped pendulum bulbs driven by pivot acceleration and gravity.
  const breezeScale = windScale;
  for (const ornament of sim.ornaments) {
    const spec = ornament.spec;
    const swag = sim.swags[spec.swag];
    const pivot = ornamentPivot(swag, spec);

    const pivotVx = (pivot.x - ornament.prevX) / dt;
    const pivotVy = (pivot.y - ornament.prevY) / dt;
    const pivotAx = clamp((pivotVx - ornament.prevVx) / dt, -2600, 2600);
    const pivotAy = clamp((pivotVy - ornament.prevVy) / dt, -2600, 2600);
    ornament.prevX = pivot.x;
    ornament.prevY = pivot.y;
    ornament.prevVx = pivotVx;
    ornament.prevVy = pivotVy;

    const length = spec.length;
    const sinTheta = Math.sin(ornament.theta);
    const cosTheta = Math.cos(ornament.theta);
    const breeze = breezeScale * Math.sin(time * 1.15 + spec.phase) * 0.12;
    const accel =
      -(GRAVITY / length) * sinTheta -
      (pivotAx / length) * cosTheta * 0.45 -
      (pivotAy / length) * sinTheta * 0.15 +
      breeze;
    ornament.omega = (ornament.omega + accel * dt) * Math.exp(-2.8 * dt);
    ornament.theta = clamp(ornament.theta + ornament.omega * dt, -0.75, 0.75);

    // Small opposite reaction load back onto the rope nodes.
    const push = clamp(Math.sin(ornament.theta) * 0.02, -0.03, 0.03);
    const a = swag.nodes[spec.seg];
    const b = swag.nodes[spec.seg + 1];
    if (!a.pinned) a.px += push * 0.5;
    if (!b.pinned) b.px += push * 0.5;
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
        className="newyear-twinkle relative mt-px flex items-center justify-center"
        style={{ animationDelay: `${spec.delay}s` }}
      >
        <span
          className="newyear-glow absolute -inset-[7px] rounded-full"
          style={{
            background: `radial-gradient(circle, rgba(${tone.glow}, 0.5) 0%, rgba(${tone.glow}, 0) 70%)`,
            animationDelay: `${spec.delay}s`,
          }}
        />
        <span
          className="newyear-glow-boost absolute -inset-[10px] rounded-full"
          style={{
            background: `radial-gradient(circle, rgba(${tone.glow}, 0.55) 0%, rgba(${tone.glow}, 0) 72%)`,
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

/**
 * Interactive New Year garland: a sub-stepped Verlet rope pinned to inset hooks,
 * uniform arc-length spaced bulbs on the drawn wire, damped pendulum motion,
 * traveling wind, pointer gusts, tap-to-pluck and mouse/pen wire dragging.
 * Reduced motion without an explicit toggle renders the pre-settled scene with
 * no animation loop; gentle mode scales motion and disables dragging.
 */
export function FestiveGarland({
  animated,
  gentle = false,
}: {
  animated: boolean;
  gentle?: boolean;
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const pathRefs = React.useRef<(SVGPathElement | null)[]>([]);
  const ornamentRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [width, setWidth] = React.useState<number | null>(null);

  React.useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.round(el.clientWidth);
      setWidth((prev) => (prev === next ? prev : next));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const layout = React.useMemo(
    () =>
      width && width > 0
        ? buildLayout(width, tierForWidth(width))
        : null,
    [width]
  );

  React.useLayoutEffect(() => {
    if (!layout || !animated) return;
    const container = containerRef.current;
    if (!container) return;

    const sim = createSim(layout);
    const metrics = TIERS[layout.tier];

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
    let originX = 0;
    let originY = 0;
    const updateOrigin = () => {
      const rect = container.getBoundingClientRect();
      originX = rect.left;
      originY = rect.top;
    };
    updateOrigin();

    let grab: Grab | null = null;
    let activeTimer = 0;

    const resetPointer = () => {
      pointer.inZone = false;
      pointer.vx = 0;
      pointer.vy = 0;
      pointer.lastMove = 0;
    };

    const flashActive = (hold = false) => {
      container.dataset.active = "true";
      window.clearTimeout(activeTimer);
      if (!hold) {
        activeTimer = window.setTimeout(() => {
          container.dataset.active = "false";
        }, 420);
      }
    };

    const releaseGrab = (withVelocity: boolean) => {
      if (!grab) return;
      const node = sim.swags[grab.swag]?.nodes[grab.node];
      if (node) {
        node.pinned = false;
        if (withVelocity) {
          node.px =
            node.x - clamp(pointer.vx, -2400, 2400) * SUBSTEP_DT * 0.5;
          node.py =
            node.y - clamp(pointer.vy, -2000, 2000) * SUBSTEP_DT * 0.5;
        }
      }
      grab = null;
      flashActive();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" && !grab) return;
      const x = event.clientX - originX;
      const y = event.clientY - originY;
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
      pointer.inZone = y >= -20 && y <= HEIGHT + 34;
    };

    const isInteractiveTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          "a, button, input, textarea, select, [role='dialog'], [role='tooltip'], [contenteditable='true']"
        )
      );
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (isInteractiveTarget(event.target)) return;
      const x = event.clientX - originX;
      const y = event.clientY - originY;
      if (y < -10 || y > HEIGHT + 34) return;

      pointer.x = x;
      pointer.y = y;
      pointer.lastClientX = event.clientX;
      pointer.lastClientY = event.clientY;
      pointer.lastTime = performance.now();
      pointer.lastMove = pointer.lastTime;

      // Mouse/pen can grab and drag a wire node; touch stays tap-to-pluck.
      if (
        !gentle &&
        event.pointerType !== "touch" &&
        y >= -10 &&
        y <= HEIGHT + 10
      ) {
        let best: { swag: number; node: number; d: number } | null = null;
        for (let s = 0; s < sim.swags.length; s++) {
          const nodes = sim.swags[s].nodes;
          for (let k = 1; k < nodes.length - 1; k++) {
            if (nodes[k].pinned) continue;
            const dx = nodes[k].x - x;
            const dy = nodes[k].y - y;
            const d = Math.hypot(dx, dy);
            if (d < metrics.grabRadius && (!best || d < best.d)) {
              best = { swag: s, node: k, d };
            }
          }
        }
        if (best) {
          const node = sim.swags[best.swag].nodes[best.node];
          grab = {
            swag: best.swag,
            node: best.node,
            offsetX: node.x - x,
            offsetY: node.y - y,
          };
          node.pinned = true;
          flashActive(true);
          return;
        }
      }

      // Tap/click near the wire plucks it with a radial impulse.
      const radius = metrics.pluckRadius;
      const impulse = (layout.tier === 2 ? 2.4 : 1.7) * (gentle ? 0.5 : 1);
      let plucked = false;
      for (const swag of sim.swags) {
        for (const node of swag.nodes) {
          if (node.pinned) continue;
          const dx = node.x - x;
          const dy = node.y - y;
          const d = Math.hypot(dx, dy);
          if (d >= radius) continue;
          const falloff = 1 - d / radius;
          const weight = falloff * falloff;
          node.py -= impulse * weight;
          node.px -= (dx / radius) * impulse * 0.22 * weight;
          plucked = true;
        }
      }
      if (plucked) flashActive();
    };

    const onPointerUp = () => {
      releaseGrab(true);
    };

    const onPointerCancel = () => {
      releaseGrab(false);
    };

    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget && !grab) resetPointer();
    };

    const onBlur = () => {
      releaseGrab(false);
      resetPointer();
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
      while (acc >= SUBSTEP_DT && steps < MAX_SUBSTEPS) {
        time += SUBSTEP_DT;
        stepSim(sim, SUBSTEP_DT, time, pointer, layout, grab, gentle);
        acc -= SUBSTEP_DT;
        steps++;
      }
      if (steps === MAX_SUBSTEPS) acc = 0;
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
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerCancel, {
      passive: true,
    });
    window.addEventListener("pointerout", onPointerOut, { passive: true });
    window.addEventListener("scroll", updateOrigin, { passive: true });
    window.addEventListener("resize", updateOrigin, { passive: true });
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      releaseGrab(false);
      window.clearTimeout(activeTimer);
      delete container.dataset.active;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("scroll", updateOrigin);
      window.removeEventListener("resize", updateOrigin);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [layout, animated, gentle]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="festive-garland pointer-events-none absolute inset-x-0 top-0 select-none"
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
              <Bulb spec={ornament} />
            </span>
          ))}
        </>
      )}
    </div>
  );
}
