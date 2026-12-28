"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { useHoliday } from "@/components/holiday/holiday-provider";
import { SnowflakeIcon } from "@/components/holiday/newyear-icons";
import { cn } from "@/lib/utils";

type HolidayToggleProps = React.ComponentPropsWithoutRef<typeof Button>;

const HolidayToggle = React.forwardRef<HTMLButtonElement, HolidayToggleProps>(
  ({ className, onClick, ...props }, ref) => {
    const { festiveEnabled, mounted, toggleFestive } = useHoliday();
    const active = mounted && festiveEnabled;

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
              ? "Disable snowfall"
              : "Enable snowfall"
            : "Toggle snowfall"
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
        <span className="relative inline-flex size-5 items-center justify-center">
          <SnowflakeIcon
            strokeWidth={1.7}
            className={cn(
              "size-5 transition-[transform,color] duration-500 ease-out motion-reduce:transition-none",
              active
                ? "rotate-0 text-foreground"
                : "rotate-45 text-muted-foreground"
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-amber-500 transition-[opacity,scale] duration-300 ease-out motion-reduce:transition-none dark:bg-amber-300",
              active ? "scale-100 opacity-100" : "scale-0 opacity-0"
            )}
          />
        </span>
      </Button>
    );
  }
);

HolidayToggle.displayName = "HolidayToggle";

export { HolidayToggle };
