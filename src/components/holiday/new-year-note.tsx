"use client";

import * as React from "react";
import { useHoliday } from "@/components/holiday/holiday-provider";
import { SparkleIcon } from "@/components/holiday/newyear-icons";
import {
  getNewYearTransition,
  isNewYearWindow,
} from "@/components/holiday/season";

const noopSubscribe = () => () => {};

type NotePhase = "off" | "eve" | "new-year";

function getPhaseSnapshot(): NotePhase {
  if (!isNewYearWindow()) return "off";
  return new Date().getMonth() === 0 ? "new-year" : "eve";
}

function getServerSnapshot(): NotePhase {
  return "off";
}

export function NewYearNote() {
  const { festiveEnabled, mounted } = useHoliday();
  const phase = React.useSyncExternalStore(
    noopSubscribe,
    getPhaseSnapshot,
    getServerSnapshot
  );

  if (!mounted || !festiveEnabled || phase === "off") return null;

  const { from, to } = getNewYearTransition();
  return (
    <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <SparkleIcon className="size-3 text-amber-500 dark:text-amber-300" />
      <span>
        {from} → {to} · {phase === "new-year" ? "Happy New Year" : `Hello ${to}`}
      </span>
    </p>
  );
}
