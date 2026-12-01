import { cn } from "@/lib/utils";

interface BlurFadeProps {
  children: React.ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
  yOffset?: number;
  inView?: boolean;
  inViewMargin?: string;
  blur?: string;
}

// CSS-only entrance so the content paints without waiting for hydration.
const BlurFade = ({
  children,
  className,
  duration = 0.4,
  delay = 0,
}: BlurFadeProps) => {
  return (
    <div
      className={cn("blur-fade-in", className)}
      style={{
        animationDuration: `${duration}s`,
        animationDelay: `${0.04 + delay}s`,
      }}
    >
      {children}
    </div>
  );
};

export default BlurFade;
