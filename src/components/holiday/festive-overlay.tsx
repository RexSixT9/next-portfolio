"use client";

import { useTheme } from "next-themes";
import { useHoliday } from "@/components/holiday/holiday-provider";
import { FestiveCanvas, type FestiveMode } from "@/components/holiday/festive-canvas";
import {
  useDocumentVisible,
  useMediaQuery,
} from "@/components/holiday/use-media-query";

export function FestiveOverlay() {
  const { festiveEnabled, mounted, hasExplicitPreference } = useHoliday();
  const { resolvedTheme } = useTheme();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isCompact = useMediaQuery("(max-width: 639px)");
  const tabVisible = useDocumentVisible();

  if (!mounted || !festiveEnabled || !tabVisible) return null;

  // On reduced-motion systems snow, dust and decorations still render — as a
  // static scene. An explicit toggle in the dock is treated as consent for
  // gentle motion and a softer click burst.
  const mode: FestiveMode = !reducedMotion
    ? "full"
    : hasExplicitPreference
      ? "gentle"
      : "static";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden print:hidden"
    >
      <FestiveCanvas
        mode={mode}
        compact={isCompact}
        dark={resolvedTheme === "dark"}
      />
    </div>
  );
}
