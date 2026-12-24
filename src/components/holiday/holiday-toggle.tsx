"use client";

import * as React from "react";
import { Snowflake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHoliday } from "@/components/holiday/holiday-provider";
import { cn } from "@/lib/utils";

type HolidayToggleProps = React.ComponentPropsWithoutRef<typeof Button>;

const HolidayToggle = React.forwardRef<HTMLButtonElement, HolidayToggleProps>(
  ({ className, onClick, ...props }, ref) => {
    const { festiveEnabled, mounted, toggleFestive } = useHoliday();

    return (
      <Button
        ref={ref}
        type="button"
        variant="ghost"
        size="icon"
        aria-pressed={mounted ? festiveEnabled : undefined}
        aria-label={
          mounted
            ? festiveEnabled
              ? "Disable holiday snow"
              : "Enable holiday snow"
            : "Toggle holiday snow"
        }
        className={cn(
          "relative size-10 shrink-0 cursor-pointer rounded-3xl border border-border bg-background text-muted-foreground",
          "hover:-translate-y-1 hover:scale-110 hover:bg-muted hover:text-foreground",
          "transition-[color,background-color,transform,translate,scale] duration-200 ease-out",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          className
        )}
        onClick={(event) => {
          onClick?.(event);
          toggleFestive();
        }}
        {...props}
      >
        <Snowflake aria-hidden className="size-5" />
      </Button>
    );
  }
);

HolidayToggle.displayName = "HolidayToggle";

export { HolidayToggle };
