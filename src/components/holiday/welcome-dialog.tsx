"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useHoliday } from "@/components/holiday/holiday-provider";
import { SparkleIcon } from "@/components/holiday/newyear-icons";
import { getNewYearTransition } from "@/components/holiday/season";
import { markWelcomeSeen } from "@/components/holiday/welcome-storage";

export function WelcomeDialog({ onDismiss }: { onDismiss: () => void }) {
  const { festiveEnabled, setFestiveEnabled } = useHoliday();
  const [open, setOpen] = React.useState(true);
  const { from, to: nextYear } = getNewYearTransition();

  const close = React.useCallback(
    (nextFestive?: boolean) => {
      if (typeof nextFestive === "boolean") setFestiveEnabled(nextFestive);
      markWelcomeSeen();
      setOpen(false);
      onDismiss();
    },
    [setFestiveEnabled, onDismiss]
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) close();
      }}
    >
      <DialogContent className="sm:max-w-[22rem]">
        <DialogHeader className="gap-1.5">
          <span className="mb-1 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <SparkleIcon className="size-3.5 text-amber-500 dark:text-amber-300" />
            {from} → {nextYear}
          </span>
          <DialogTitle>Hello {nextYear}</DialogTitle>
          <DialogDescription>
            Turn on a quiet New Year layer — snowfall, garland lights and a
            little sparkle. You can switch it off any time from the dock.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            className="min-h-11 w-full sm:w-auto"
            onClick={() => close(true)}
          >
            {festiveEnabled ? "Keep the snow" : "Turn on snow"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-11 w-full sm:w-auto"
            onClick={() => close(festiveEnabled ? false : undefined)}
          >
            {festiveEnabled ? "Turn it off" : "Not now"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
