"use client";

import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HolidayToggle } from "@/components/holiday/holiday-toggle";
import { useHoliday } from "@/components/holiday/holiday-provider";

export function HolidayDockItem() {
  const { festiveEnabled, mounted } = useHoliday();
  const label =
    mounted && festiveEnabled ? "Holiday snow: on" : "Holiday snow: off";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <HolidayToggle />
      </TooltipTrigger>
      <TooltipContent
        side="top"
        sideOffset={8}
        className="rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] dark:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]"
      >
        <p>{label}</p>
        <TooltipArrow className="fill-primary" />
      </TooltipContent>
    </Tooltip>
  );
}
