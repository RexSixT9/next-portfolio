"use client";

import * as React from "react";
import { useHoliday } from "@/components/holiday/holiday-provider";
import {
  FESTIVE_BURST_EVENT,
  type FestiveBurstDetail,
} from "@/components/holiday/festive-canvas";
import { FestiveGarland } from "@/components/holiday/festive-garland";
import {
  ChampagneIcon,
  FireworkIcon,
  SparkleIcon,
  SparklerIcon,
} from "@/components/holiday/newyear-icons";
import { useMediaQuery } from "@/components/holiday/use-media-query";
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type SparkleSpec = {
  left?: string;
  right?: string;
  top: string;
  delay: string;
  size: number;
  gold: boolean;
};

const sparkles: SparkleSpec[] = [
  { left: "3%", top: "13%", delay: "0s", size: 12, gold: true },
  { left: "8%", top: "32%", delay: "1.2s", size: 7, gold: false },
  { right: "3%", top: "15%", delay: "0.5s", size: 11, gold: true },
  { right: "8%", top: "34%", delay: "1.9s", size: 7, gold: false },
  { left: "4%", top: "62%", delay: "2.4s", size: 8, gold: false },
  { right: "4%", top: "61%", delay: "1.6s", size: 8, gold: true },
  { left: "10%", top: "47%", delay: "2.8s", size: 6, gold: true },
  { right: "10%", top: "48%", delay: "0.9s", size: 6, gold: false },
];

const sparklerButtonClass =
  "pointer-events-auto inline-flex size-12 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition-[transform,background-color,color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none";

/** Interactive sparkler: waves once and asks the canvas for a gold burst. */
function SparklerButton() {
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const [wave, setWave] = React.useState(0);

  const handleWave = React.useCallback(() => {
    const button = buttonRef.current;
    if (button) {
      const rect = button.getBoundingClientRect();
      window.dispatchEvent(
        new CustomEvent<FestiveBurstDetail>(FESTIVE_BURST_EVENT, {
          detail: {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            strength: 1.6,
          },
        })
      );
    }
    setWave((count) => count + 1);
  }, []);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          ref={buttonRef}
          type="button"
          aria-label="Wave the sparkler"
          className={sparklerButtonClass}
          onClick={handleWave}
        >
          <span
            key={wave}
            className="festive-sparkler inline-flex items-center justify-center"
            data-wave={wave > 0 ? "true" : undefined}
          >
            <SparklerIcon className="size-6" strokeWidth={1.55} />
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent
        side="left"
        sideOffset={10}
        className="rounded-xl bg-primary px-4 py-2 text-sm text-primary-foreground shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] dark:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]"
      >
        <p>Wave the sparkler</p>
        <TooltipArrow className="fill-primary" />
      </TooltipContent>
    </Tooltip>
  );
}

function NewYearSparkles() {
  return (
    <>
      {sparkles.map((sparkle, index) => (
        <SparkleIcon
          key={index}
          className={`newyear-twinkle absolute ${
            sparkle.gold
              ? "text-amber-500/70 dark:text-amber-300/65"
              : "text-muted-foreground/45"
          }`}
          style={{
            left: sparkle.left,
            right: sparkle.right,
            top: sparkle.top,
            width: sparkle.size,
            height: sparkle.size,
            animationDelay: sparkle.delay,
          }}
        />
      ))}
    </>
  );
}

export function FestiveDecor() {
  const { festiveEnabled, mounted, hasExplicitPreference } = useHoliday();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  if (!mounted || !festiveEnabled) return null;

  // Reduced-motion visitors still see the complete decoration set, but the
  // garland and sparkler only animate after an explicit dock toggle.
  const animated = !reducedMotion || hasExplicitPreference;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden print:hidden"
      >
        <FestiveGarland animated={animated} gentle={reducedMotion} />

        <span className="absolute left-6 top-24 hidden text-muted-foreground/45 lg:block xl:left-10">
          <FireworkIcon className="size-24" strokeWidth={0.8} />
        </span>

        <span className="absolute bottom-24 left-6 hidden text-muted-foreground/40 lg:block xl:left-10">
          <ChampagneIcon className="size-20" strokeWidth={0.85} />
        </span>

        {!animated && (
          <span className="absolute right-8 top-44 hidden size-12 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm lg:inline-flex xl:right-12">
            <SparklerIcon className="size-6" strokeWidth={1.55} />
          </span>
        )}

        <NewYearSparkles />
      </div>

      {animated && (
        <div className="pointer-events-none fixed inset-0 z-30 hidden overflow-hidden print:hidden lg:block">
          <div className="absolute right-8 top-44 xl:right-12">
            <SparklerButton />
          </div>
        </div>
      )}
    </>
  );
}
