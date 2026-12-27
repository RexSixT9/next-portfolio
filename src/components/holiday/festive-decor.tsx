"use client";

import {
  isNewYearWindow,
  useHoliday,
} from "@/components/holiday/holiday-provider";
import { FestiveGarland } from "@/components/holiday/festive-garland";
import { useMediaQuery } from "@/components/holiday/use-media-query";

const sparkles = [
  { left: "5%", top: "13%", delay: "0s", size: 12 },
  { left: "17%", top: "7%", delay: "0.9s", size: 8 },
  { left: "83%", top: "9%", delay: "0.4s", size: 9 },
  { left: "93%", top: "17%", delay: "1.3s", size: 13 },
  { left: "72%", top: "5%", delay: "1.8s", size: 7 },
  { left: "11%", top: "26%", delay: "2.2s", size: 7 },
];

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
      <FestiveGarland animated={animated} />
      <HollySprig />
      <SantaStick />
      <StockingOrnament />
      <FrostEdge />
      {isNewYearWindow() && <NewYearSparkles />}
    </div>
  );
}
