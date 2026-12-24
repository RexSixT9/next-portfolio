"use client";

import { useHoliday } from "@/components/holiday/holiday-provider";

export function FestiveGiftAccent() {
  const { festiveEnabled, mounted } = useHoliday();

  if (!mounted || !festiveEnabled) return null;

  return (
    <svg
      aria-hidden="true"
      className="absolute -left-9 top-1/2 hidden h-7 w-7 -translate-y-1/2 opacity-75 sm:block"
      viewBox="0 0 32 32"
      fill="none"
    >
      <rect
        x="5"
        y="13"
        width="22"
        height="15"
        rx="2"
        fill="var(--muted)"
        stroke="var(--muted-foreground)"
        strokeWidth="1.4"
      />
      <rect
        x="3"
        y="9"
        width="26"
        height="5"
        rx="1.5"
        fill="var(--card)"
        stroke="var(--foreground)"
        strokeWidth="1.4"
      />
      <path
        d="M16 9 V28"
        stroke="var(--foreground)"
        strokeWidth="1.4"
        opacity="0.7"
      />
      <path
        d="M16 9 C10 9 9 3 13 3 C15 3 16 6 16 9 Z M16 9 C22 9 23 3 19 3 C17 3 16 6 16 9 Z"
        stroke="var(--muted-foreground)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="11.5" r="1" fill="#fde68a" opacity="0.85" />
    </svg>
  );
}
