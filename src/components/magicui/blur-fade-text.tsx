import { cn } from "@/lib/utils";

interface BlurFadeTextProps {
  text: string;
  className?: string;
  as?: "div" | "h1" | "h2" | "p";
  duration?: number;
  characterDelay?: number;
  delay?: number;
  yOffset?: number;
  animateByCharacter?: boolean;
}

// CSS-only entrance so the headline paints without waiting for hydration.
const BlurFadeText = ({
  text,
  className,
  as: Tag = "div",
  duration = 0.4,
  characterDelay = 0.03,
  delay = 0,
  animateByCharacter = false,
}: BlurFadeTextProps) => {
  const animationStyle = (index = 0) => ({
    animationDuration: `${duration}s`,
    animationDelay: `${delay + index * characterDelay}s`,
  });

  if (animateByCharacter) {
    return (
      <Tag className="flex">
        {Array.from(text).map((char, i) => (
          <span
            key={i}
            className={cn("blur-fade-in inline-block", className)}
            style={{
              ...animationStyle(i),
              width: char.trim() === "" ? "0.2em" : "auto",
            }}
          >
            {char}
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <Tag className="flex">
      <span
        className={cn("blur-fade-in inline-block", className)}
        style={animationStyle()}
      >
        {text}
      </span>
    </Tag>
  );
};

export default BlurFadeText;
