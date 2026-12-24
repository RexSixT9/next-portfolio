"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useHoliday } from "@/components/holiday/holiday-provider";

// Client-only code split: Next.js 16 requires `ssr: false` inside a Client Component.
const Snowfall = dynamic(() => import("react-snowfall"), { ssr: false });

export function SnowfallOverlay() {
  const { festiveEnabled, mounted } = useHoliday();
  const { resolvedTheme } = useTheme();
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [tabVisible, setTabVisible] = React.useState(true);
  const [isCompact, setIsCompact] = React.useState(false);

  React.useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compactQuery = window.matchMedia("(max-width: 640px)");
    const sync = () => {
      setReducedMotion(motionQuery.matches);
      setIsCompact(compactQuery.matches);
      setTabVisible(document.visibilityState === "visible");
    };
    sync();
    motionQuery.addEventListener("change", sync);
    compactQuery.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      motionQuery.removeEventListener("change", sync);
      compactQuery.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  if (!mounted || !festiveEnabled || reducedMotion || !tabVisible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      <Snowfall
        snowflakeCount={isCompact ? 45 : 100}
        radius={[0.5, 2.5]}
        speed={[0.8, 2.2]}
        wind={[-0.5, 0.8]}
        opacity={[0.45, 0.9]}
        color={resolvedTheme === "dark" ? "#ffffff" : "#7dd3fc"}
      />
    </div>
  );
}
