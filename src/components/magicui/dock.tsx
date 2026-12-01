import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface DockProps {
  className?: string;
  children: ReactNode;
  magnification?: number;
  distance?: number;
}

interface DockIconProps {
  className?: string;
  children?: ReactNode;
}

// CSS-only dock: no animation library needed for the hover lift.
const Dock = ({ className, children }: DockProps) => {
  return (
    <div
      className={cn(
        "mx-auto w-max h-full flex items-end justify-center overflow-visible rounded-full border",
        className
      )}
    >
      {children}
    </div>
  );
};

const DockIcon = ({ className, children }: DockIconProps) => {
  return (
    <div
      className={cn(
        "relative flex aspect-square size-10 shrink-0 items-center justify-center rounded-full transition-transform duration-200 ease-out hover:-translate-y-1 hover:scale-110",
        className
      )}
    >
      <div className="flex size-5 items-center justify-center">{children}</div>
    </div>
  );
};

export { Dock, DockIcon };
export type { DockProps, DockIconProps };
