"use client";

import { FlickeringGrid } from "@/components/magicui/flickering-grid";
import { useHoliday } from "@/components/holiday/holiday-provider";

export function AmbientGrid() {
  const { festiveEnabled } = useHoliday();

  return (
    <div className="absolute inset-0 top-0 left-0 right-0 h-25 overflow-hidden z-0">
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
    </div>
  );
}
