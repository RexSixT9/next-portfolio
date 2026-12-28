"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { MoonIcon, SunIcon } from "@radix-ui/react-icons";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

type ModeToggleProps = React.ComponentPropsWithoutRef<typeof Button>;

const noopSubscribe = () => () => {};

const ModeToggle = React.forwardRef<HTMLButtonElement, ModeToggleProps>(
  ({ className, onClick, ...props }, ref) => {
    const { resolvedTheme, setTheme } = useTheme();
    const mounted = React.useSyncExternalStore(
      noopSubscribe,
      () => true,
      () => false
    );

    const isDark = resolvedTheme === "dark";

    return (
      <Button
        ref={ref}
        type="button"
        variant="ghost"
        size="icon"
        className={cn(
          "relative size-10 shrink-0 cursor-pointer rounded-3xl border border-border bg-background text-muted-foreground",
          "hover:-translate-y-1 hover:scale-110 hover:bg-muted hover:text-foreground",
          "transition-[color,background-color,transform,translate,scale] duration-200 ease-out",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          className
        )}
        onClick={(event) => {
          onClick?.(event);
          setTheme(isDark ? "light" : "dark");
        }}
        aria-label={
          mounted
            ? `Switch to ${isDark ? "light" : "dark"} theme`
            : "Toggle theme"
        }
        {...props}
      >
        <span className="relative flex size-5 items-center justify-center">
          <SunIcon
            aria-hidden
            className="absolute size-full rotate-0 scale-100 transition-transform duration-200 dark:-rotate-90 dark:scale-0"
          />
          <MoonIcon
            aria-hidden
            className="absolute size-full rotate-90 scale-0 transition-transform duration-200 dark:rotate-0 dark:scale-100"
          />
        </span>
      </Button>
    );
  }
);

ModeToggle.displayName = "ModeToggle";

export { ModeToggle };
