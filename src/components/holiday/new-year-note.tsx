"use client";

import * as React from "react";
import {
  getNewYearTransition,
  isNewYearWindow,
  useHoliday,
} from "@/components/holiday/holiday-provider";

const noopSubscribe = () => () => {};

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

  const { from, to } = getNewYearTransition();
  return (
    <p className="mt-2 text-xs text-muted-foreground">
      {from} → {to} · Happy New Year
    </p>
  );
}
