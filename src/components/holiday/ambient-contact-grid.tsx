"use client";

import { FlickeringGrid } from "@/components/magicui/flickering-grid";
import { useHoliday } from "@/components/holiday/holiday-provider";

export function AmbientContactGrid() {
  const { festiveEnabled } = useHoliday();

  return (
    <FlickeringGrid
      className="h-full w-full"
      squareSize={2}
      gridGap={2}
      paused={festiveEnabled}
      style={{
        maskImage: "linear-gradient(to bottom, black, transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, black, transparent)",
      }}
    />
  );
}
