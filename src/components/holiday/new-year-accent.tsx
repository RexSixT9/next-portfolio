"use client";

import { useHoliday } from "@/components/holiday/holiday-provider";
import { SparkleIcon } from "@/components/holiday/newyear-icons";

/** Small New Year spark beside the contact heading. */
export function NewYearAccent() {
  const { festiveEnabled, mounted } = useHoliday();

  if (!mounted || !festiveEnabled) return null;

  return (
    <span
      aria-hidden="true"
      className="absolute -left-9 top-1/2 hidden -translate-y-1/2 text-amber-500/90 sm:block dark:text-amber-300/80"
    >
      <SparkleIcon className="size-7" />
    </span>
  );
}
