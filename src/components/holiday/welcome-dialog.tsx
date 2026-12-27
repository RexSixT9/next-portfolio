"use client";

import * as React from "react";
import { Snowflake } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getNewYearTransition,
  useHoliday,
} from "@/components/holiday/holiday-provider";
import { markWelcomeSeen } from "@/components/holiday/welcome-storage";

export function WelcomeDialog({ onDismiss }: { onDismiss: () => void }) {
  const { festiveEnabled, setFestiveEnabled } = useHoliday();
  const [open, setOpen] = React.useState(true);
  const { to: nextYear } = getNewYearTransition();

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
      <DialogContent>
        <DialogHeader>
          <span className="mb-1 inline-flex size-10 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
            <Snowflake className="size-5" aria-hidden="true" />
          </span>
          <DialogTitle>Happy Holidays &amp; Hello {nextYear}</DialogTitle>
          <DialogDescription>
            Thanks for stopping by. Turn on a light snowfall and subtle holiday
            decorations — you can switch them off any time from the dock below.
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
