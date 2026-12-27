"use client";

import { useTheme } from "next-themes";
import { useHoliday } from "@/components/holiday/holiday-provider";
import { SnowfallCanvas, type SnowMode } from "@/components/holiday/snowfall-canvas";
import {
  useDocumentVisible,
  useMediaQuery,
} from "@/components/holiday/use-media-query";

export function SnowfallOverlay() {
  const { festiveEnabled, mounted, hasExplicitPreference } = useHoliday();
  const { resolvedTheme } = useTheme();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isCompact = useMediaQuery("(max-width: 639px)");
  const tabVisible = useDocumentVisible();

  if (!mounted || !festiveEnabled || !tabVisible) return null;

  // On reduced-motion systems the snow stays visible but static by default.
  // An explicit toggle in the dock is treated as consent for gentle motion.
  const mode: SnowMode = !reducedMotion
    ? "full"
    : hasExplicitPreference
      ? "gentle"
      : "static";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden print:hidden"
    >
      <SnowfallCanvas
        mode={mode}
        compact={isCompact}
        color={resolvedTheme === "dark" ? "255, 255, 255" : "125, 211, 252"}
      />
    </div>
  );
}
