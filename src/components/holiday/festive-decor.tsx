"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useHoliday } from "@/components/holiday/holiday-provider";

type Point = { x: number; y: number };

/** Parabolic catenary swags with bulbs spaced by arc length, not flat x. */
function buildGarland(swags: number, bulbCount: number) {
  const swagWidth = 1200 / swags;
  const anchorY = 10;
  const sag = 34;
  const wireY = (x: number) => {
    const t = (x % swagWidth) / (swagWidth / 2) - 1;
    return anchorY + sag * (1 - t * t);
  };

  const points: Point[] = Array.from({ length: 601 }, (_, i) => {
    const x = i * 2;
    return { x, y: wireY(x) };
  });
  const wire = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y.toFixed(1)}`)
    .join(" ");

  const cumulative = [0];
  for (let i = 1; i < points.length; i++) {
    cumulative[i] =
      cumulative[i - 1] +
      Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  const total = cumulative[cumulative.length - 1];

  const bulbs = Array.from({ length: bulbCount }, (_, i) => {
    const target = (total * (i + 0.5)) / bulbCount;
    let lo = 0;
    let hi = cumulative.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cumulative[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const prev = points[Math.max(0, lo - 1)];
    const curr = points[lo];
    const span = cumulative[lo] - cumulative[lo - 1] || 1;
    const ratio = (target - cumulative[lo - 1]) / span;
    return {
      x: prev.x + (curr.x - prev.x) * ratio,
      y: prev.y + (curr.y - prev.y) * ratio,
    };
  });

  const baubles = Array.from({ length: swags }, (_, i) => {
    const x = (i + 0.5) * swagWidth;
    return { x, y: wireY(x) };
  });
  const anchors = Array.from({ length: swags + 1 }, (_, i) => i * swagWidth);

  return { wire, bulbs, baubles, anchors };
}

const mobileGarland = buildGarland(1, 10);
const desktopGarland = buildGarland(3, 24);

const sparkles = [
  { left: "5%", top: "13%", delay: "0s", size: 12 },
  { left: "17%", top: "7%", delay: "0.9s", size: 8 },
  { left: "83%", top: "9%", delay: "0.4s", size: 9 },
  { left: "93%", top: "17%", delay: "1.3s", size: 13 },
  { left: "72%", top: "5%", delay: "1.8s", size: 7 },
  { left: "11%", top: "26%", delay: "2.2s", size: 7 },
];

function isNewYearWindow(date: Date = new Date()): boolean {
  const month = date.getMonth();
  const day = date.getDate();
  return (month === 11 && day >= 31) || (month === 0 && day <= 5);
}

type GarlandData = ReturnType<typeof buildGarland>;

function Garland({
  data,
  className,
}: {
  data: GarlandData;
  className?: string;
}) {
  return (
    <div className={cn("absolute inset-x-0 top-0 h-20 w-full", className)}>
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1200 80"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d={data.wire}
          stroke="var(--muted-foreground)"
          strokeWidth="1.4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          opacity="0.65"
        />
      </svg>
      {data.anchors.map((x) => (
        <span
          key={x}
          className="absolute size-1.5 -translate-x-1/2 rounded-full bg-muted-foreground/70"
          style={{ left: `${(x / 1200) * 100}%`, top: "9px" }}
        />
      ))}
      {data.bulbs.map((bulb, i) => (
        <span
          key={i}
          className={cn(
            "festive-twinkle absolute -translate-x-1/2",
            i % 2 === 1 && "festive-secondary-bulb"
          )}
          style={{
            left: `${(bulb.x / 1200) * 100}%`,
            top: `${bulb.y}px`,
            animationDelay: `${(i % 8) * 0.4}s`,
          }}
        >
          <span className="mx-auto block h-2 w-px bg-muted-foreground/70" />
          <span className="relative mx-auto flex size-2.5 items-center justify-center rounded-full bg-muted-foreground/80 ring-1 ring-foreground/20">
            <span className="festive-glow absolute -inset-1.5 rounded-full bg-[#fde68a]/40" />
            <span className="relative size-1.5 rounded-full bg-[#fde68a] shadow-[0_0_5px_rgba(253,230,138,0.65)]" />
          </span>
        </span>
      ))}
      {data.baubles.map((bauble, i) => (
        <span
          key={bauble.x}
          className="festive-sway absolute -translate-x-1/2"
          style={{
            left: `${(bauble.x / 1200) * 100}%`,
            top: `${bauble.y}px`,
            animationDelay: `${i * -1.7}s`,
          }}
        >
          <span className="mx-auto block h-3.5 w-px bg-muted-foreground/70" />
          <span className="relative mx-auto mt-0.5 flex size-5 items-center justify-center rounded-full border border-foreground/55 bg-card shadow-sm">
            <span className="absolute -top-1 size-1.5 rounded-sm bg-muted-foreground/80" />
            <span className="size-1.5 rounded-full bg-[#fde68a]/80" />
          </span>
        </span>
      ))}
    </div>
  );
}

function FestiveLights() {
  return (
    <>
      <Garland data={mobileGarland} className="sm:hidden" />
      <Garland data={desktopGarland} className="hidden sm:block" />
    </>
  );
}

function SantaStick() {
  const cane = "M25 212 L25 50 A25 25 0 0 1 75 50 L75 70";
  return (
    <svg
      className="absolute right-4 top-20 hidden h-72 w-32 opacity-90 lg:block xl:right-8"
      viewBox="0 0 100 220"
      fill="none"
    >
      <defs>
        <clipPath id="festive-cane-clip">
          <path
            d={cane}
            fill="none"
            stroke="white"
            strokeWidth="16"
            strokeLinecap="round"
          />
        </clipPath>
      </defs>
      <path
        d={cane}
        fill="none"
        stroke="var(--muted-foreground)"
        strokeWidth="18"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d={cane}
        fill="none"
        stroke="var(--muted)"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <g
        clipPath="url(#festive-cane-clip)"
        stroke="var(--foreground)"
        strokeWidth="7"
        opacity="0.5"
      >
        {Array.from({ length: 16 }, (_, i) => (
          <line
            key={i}
            x1={i * 14 - 20}
            y1="0"
            x2={i * 14 + 40}
            y2="220"
          />
        ))}
      </g>
    </svg>
  );
}

function HollySprig() {
  return (
    <svg
      className="absolute left-4 top-20 hidden h-28 w-24 opacity-80 lg:block xl:left-8"
      viewBox="0 0 100 120"
      fill="none"
    >
      <path
        d="M12 112 C26 84 46 54 78 12"
        stroke="var(--muted-foreground)"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.75"
      />
      <g
        fill="var(--muted)"
        stroke="var(--muted-foreground)"
        strokeWidth="1.2"
        opacity="0.8"
      >
        <path d="M24 90 C8 86 4 70 10 60 C22 62 30 74 24 90 Z" />
        <path d="M32 78 C48 72 58 78 60 90 C46 94 35 90 32 78 Z" />
        <path d="M44 58 C28 50 26 34 34 26 C46 30 52 44 44 58 Z" />
        <path d="M54 46 C70 42 80 48 82 60 C68 64 57 58 54 46 Z" />
        <path d="M66 28 C56 16 60 6 70 4 C78 12 76 22 66 28 Z" />
      </g>
      <circle cx="38" cy="70" r="3.5" fill="var(--foreground)" opacity="0.7" />
      <circle cx="46" cy="76" r="3" fill="var(--foreground)" opacity="0.7" />
      <circle cx="37" cy="69" r="1" fill="#fde68a" opacity="0.85" />
    </svg>
  );
}

function StockingOrnament() {
  return (
    <svg
      className="absolute bottom-24 left-6 hidden h-[120px] w-20 opacity-80 lg:block xl:left-10"
      viewBox="0 0 80 120"
      fill="none"
    >
      <path
        d="M30 12 C30 4 42 4 42 12"
        stroke="var(--muted-foreground)"
        strokeWidth="1.5"
        opacity="0.7"
      />
      <path
        d="M22 20 H52 V48 C52 66 48 78 62 86 C70 91 68 104 58 106 H24 C16 106 12 98 14 90 L22 48 Z"
        fill="var(--muted)"
        stroke="var(--muted-foreground)"
        strokeWidth="1.5"
        opacity="0.9"
      />
      <rect
        x="18"
        y="14"
        width="38"
        height="12"
        rx="3"
        fill="var(--card)"
        stroke="var(--foreground)"
        strokeWidth="1.4"
        opacity="0.8"
      />
      <path
        d="M26 100 H56"
        stroke="var(--foreground)"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.45"
      />
      <circle cx="37" cy="20" r="1.5" fill="#fde68a" opacity="0.8" />
    </svg>
  );
}

function FrostEdge() {
  return (
    <div
      className="absolute inset-x-0 bottom-0 h-24 opacity-60"
      style={{
        background: "linear-gradient(to top, var(--muted), transparent)",
      }}
    />
  );
}

function NewYearSparkles() {
  return (
    <>
      {sparkles.map((s) => (
        <svg
          key={s.left}
          className="festive-twinkle absolute"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDelay: s.delay,
          }}
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M8 0 L9.6 6.4 L16 8 L9.6 9.6 L8 16 L6.4 9.6 L0 8 L6.4 6.4 Z"
            fill="var(--foreground)"
            opacity="0.6"
          />
        </svg>
      ))}
    </>
  );
}

export function FestiveDecor() {
  const { festiveEnabled, mounted } = useHoliday();
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  if (!mounted || !festiveEnabled || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      <FestiveLights />
      <HollySprig />
      <SantaStick />
      <StockingOrnament />
      <FrostEdge />
      {isNewYearWindow() && <NewYearSparkles />}
    </div>
  );
}
