"use client";

import * as React from "react";
import { useHoliday } from "@/components/holiday/holiday-provider";

const noopSubscribe = () => () => {};

function isNewYearWindow(date: Date = new Date()): boolean {
  const month = date.getMonth();
  const day = date.getDate();
  return (month === 11 && day >= 31) || (month === 0 && day <= 5);
}

function getClientSnapshot(): boolean {
  return isNewYearWindow();
}

function getServerSnapshot(): boolean {
  return false;
}

export function NewYearNote() {
  const { festiveEnabled, mounted } = useHoliday();
  const inWindow = React.useSyncExternalStore(
    noopSubscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  if (!mounted || !festiveEnabled || !inWindow) return null;

  return (
    <p className="mt-2 text-xs text-muted-foreground">
      2026 → 2027 · Happy New Year
    </p>
  );
}
