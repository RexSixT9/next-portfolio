"use client";

import { useHoliday } from "@/components/holiday/holiday-provider";

/** Small New Year spark beside the contact heading. */
export function NewYearAccent() {
  const { festiveEnabled, mounted } = useHoliday();

  if (!mounted || !festiveEnabled) return null;

  return (
    <svg
      aria-hidden="true"
      className="absolute -left-9 top-1/2 hidden h-7 w-7 -translate-y-1/2 opacity-80 sm:block"
      viewBox="0 0 32 32"
      fill="none"
    >
      <path
        d="M14 5 C14.9 11.2 18.8 15.1 25 16 C18.8 16.9 14.9 20.8 14 27 C13.1 20.8 9.2 16.9 3 16 C9.2 15.1 13.1 11.2 14 5 Z"
        fill="var(--muted)"
        stroke="var(--muted-foreground)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M24 3 L25 6.4 L28.5 7.5 L25 8.6 L24 12 L23 8.6 L19.5 7.5 L23 6.4 Z"
        className="fill-amber-500/85 dark:fill-amber-300/85"
      />
    </svg>
  );
}
