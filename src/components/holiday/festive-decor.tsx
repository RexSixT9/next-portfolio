"use client";

import { useHoliday } from "@/components/holiday/holiday-provider";
import { FestiveGarland } from "@/components/holiday/festive-garland";
import { useMediaQuery } from "@/components/holiday/use-media-query";

const sparkles = [
  { left: "3%", top: "13%", delay: "0s", size: 12, gold: true },
  { left: "8%", top: "32%", delay: "1.2s", size: 7, gold: false },
  { right: "3%", top: "15%", delay: "0.5s", size: 11, gold: true },
  { right: "8%", top: "34%", delay: "1.9s", size: 7, gold: false },
  { left: "4%", top: "62%", delay: "2.4s", size: 8, gold: false },
  { right: "4%", top: "61%", delay: "1.6s", size: 8, gold: true },
  { left: "10%", top: "47%", delay: "2.8s", size: 6, gold: true },
  { right: "10%", top: "48%", delay: "0.9s", size: 6, gold: false },
];

function fourPointStar(cx: number, cy: number, radius: number) {
  const q = radius * 0.16;
  return `M${cx} ${cy - radius} Q${cx + q} ${cy - q} ${cx + radius} ${cy} Q${cx + q} ${cy + q} ${cx} ${cy + radius} Q${cx - q} ${cy + q} ${cx - radius} ${cy} Q${cx - q} ${cy - q} ${cx} ${cy - radius} Z`;
}

/** Clean single-stroke sparkler wand in the right-hand accent slot. */
function SparklerWand() {
  const tip = { x: 52, y: 146 };
  const rays = Array.from({ length: 8 }, (_, i) => {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const inner = i % 2 === 0 ? 9 : 7;
    const outer = i % 2 === 0 ? 17 : 12;
    return {
      x1: tip.x + Math.cos(angle) * inner,
      y1: tip.y + Math.sin(angle) * inner,
      x2: tip.x + Math.cos(angle) * outer,
      y2: tip.y + Math.sin(angle) * outer,
    };
  });

  return (
    <svg
      className="absolute right-4 top-20 hidden h-72 w-28 lg:block xl:right-8"
      viewBox="0 0 100 240"
      fill="none"
    >
      <path
        d="M45 226 C47 202 50 178 52 157"
        stroke="var(--muted)"
        strokeWidth="9"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M45 226 C47 202 50 178 52 157"
        stroke="var(--muted-foreground)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.75"
      />
      <g
        stroke="var(--foreground)"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.4"
      >
        <path d="M41 214 H52" />
        <path d="M42 204 H53" />
      </g>
      <g
        className="newyear-twinkle origin-center"
        style={{ animationDelay: "0.2s" }}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      >
        <g className="text-amber-500/85 dark:text-amber-300/80">
          {rays.map((ray, i) => (
            <line key={i} {...ray} />
          ))}
          <circle cx={tip.x} cy={tip.y} r="2.4" fill="currentColor" stroke="none" />
          <circle cx="33" cy="130" r="1.3" fill="currentColor" stroke="none" opacity="0.7" />
          <circle cx="73" cy="126" r="1.1" fill="currentColor" stroke="none" opacity="0.65" />
          <circle cx="62" cy="113" r="1.2" fill="currentColor" stroke="none" opacity="0.6" />
          <circle cx="39" cy="109" r="1" fill="currentColor" stroke="none" opacity="0.55" />
        </g>
      </g>
      <path
        d={fourPointStar(74, 144, 7)}
        className="fill-amber-500/75 dark:fill-amber-300/70"
      />
      <path
        d={fourPointStar(30, 146, 5)}
        fill="var(--muted-foreground)"
        opacity="0.55"
      />
    </svg>
  );
}

/** Minimal line-art firework burst replacing the old holly sprig. */
function FireworkBurst() {
  const cx = 60;
  const cy = 60;
  const rays = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * Math.PI) / 6;
    const inner = i % 2 === 0 ? 6 : 9;
    const outer = i % 2 === 0 ? 36 : 26;
    return {
      x1: cx + Math.cos(angle) * inner,
      y1: cy + Math.sin(angle) * inner,
      x2: cx + Math.cos(angle) * outer,
      y2: cy + Math.sin(angle) * outer,
    };
  });
  const dots = Array.from({ length: 6 }, (_, i) => {
    const angle = (i * Math.PI) / 3 + Math.PI / 6;
    const r = 46;
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
  });

  return (
    <svg
      className="absolute left-4 top-20 hidden h-28 w-28 lg:block xl:left-8"
      viewBox="0 0 120 120"
      fill="none"
    >
      <g
        className="newyear-twinkle origin-center"
        style={{ animationDelay: "0.6s" }}
        stroke="var(--muted-foreground)"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.8"
      >
        {rays.map((ray, i) => (
          <line key={i} {...ray} />
        ))}
      </g>
      <g fill="var(--muted-foreground)" opacity="0.6">
        {dots.map((dot, i) => (
          <circle key={i} cx={dot.x} cy={dot.y} r={i % 2 === 0 ? 1.6 : 1.2} />
        ))}
      </g>
      <path
        d={fourPointStar(cx, cy, 8)}
        className="fill-amber-500/80 dark:fill-amber-300/75"
      />
    </svg>
  );
}

/** Sparse star cluster and streamer replacing the old stocking. */
function StarCluster() {
  return (
    <svg
      className="absolute bottom-24 left-6 hidden h-[120px] w-24 lg:block xl:left-10"
      viewBox="0 0 100 120"
      fill="none"
    >
      <path
        d="M12 110 C28 92 44 78 61 60 C71 49 79 37 83 24"
        stroke="var(--muted-foreground)"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.5"
      />
      <g
        className="newyear-twinkle"
        style={{ animationDelay: "1.4s" }}
      >
        <path
          d={fourPointStar(60, 60, 12)}
          fill="var(--muted)"
          stroke="var(--muted-foreground)"
          strokeWidth="1.3"
          opacity="0.85"
        />
        <path
          d={fourPointStar(82, 25, 8)}
          className="fill-amber-500/75 dark:fill-amber-300/70"
        />
        <path
          d={fourPointStar(40, 82, 7)}
          fill="var(--muted)"
          stroke="var(--muted-foreground)"
          strokeWidth="1.2"
          opacity="0.8"
        />
        <path
          d={fourPointStar(72, 44, 5)}
          fill="var(--muted-foreground)"
          opacity="0.6"
        />
        <path
          d={fourPointStar(24, 98, 4)}
          className="fill-amber-500/65 dark:fill-amber-300/60"
        />
      </g>
      <g fill="var(--muted-foreground)" opacity="0.5">
        <circle cx="50" cy="96" r="1.3" />
        <circle cx="84" cy="58" r="1.2" />
        <circle cx="28" cy="74" r="1.1" />
        <circle cx="66" cy="16" r="1" />
      </g>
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
      {sparkles.map((sparkle, i) => (
        <svg
          key={i}
          className={`newyear-twinkle absolute ${
            sparkle.gold
              ? "text-amber-500/70 dark:text-amber-300/65"
              : "text-muted-foreground/60"
          }`}
          style={{
            left: sparkle.left,
            right: sparkle.right,
            top: sparkle.top,
            width: sparkle.size,
            height: sparkle.size,
            animationDelay: sparkle.delay,
          }}
          viewBox="0 0 16 16"
          fill="none"
        >
          <path d={fourPointStar(8, 8, 7)} fill="currentColor" />
        </svg>
      ))}
    </>
  );
}

export function FestiveDecor() {
  const { festiveEnabled, mounted, hasExplicitPreference } = useHoliday();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  if (!mounted || !festiveEnabled) return null;

  // Reduced-motion visitors still see the decorations, but the garland is
  // static unless they explicitly turned festive mode on from the dock.
  const animated = !reducedMotion || hasExplicitPreference;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden print:hidden"
    >
      <FestiveGarland animated={animated} gentle={reducedMotion} />
      <FireworkBurst />
      <SparklerWand />
      <StarCluster />
      <FrostEdge />
      <NewYearSparkles />
    </div>
  );
}
