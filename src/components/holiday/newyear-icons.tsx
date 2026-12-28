import * as React from "react";

type IconProps = React.ComponentProps<"svg">;

/**
 * Custom New Year icon set drawn on a 24px grid. Ink strokes inherit
 * `currentColor`, while the focal details carry a champagne-gold accent so the
 * same shapes work in the dock toggle, the welcome dialog and the large
 * low-opacity margin motifs.
 */
export function SparkleIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M10.9 2.2c.75 5.55 4.75 9.55 10.3 10.3-5.55.75-9.55 4.75-10.3 10.3-.75-5.55-4.75-9.55-10.3-10.3 5.55-.75 9.55-4.75 10.3-10.3Z"
        fill="currentColor"
      />
      <path
        d="M18 15.4c.3 2.1 1.7 3.5 3.8 3.8-2.1.3-3.5 1.7-3.8 3.8-.3-2.1-1.7-3.5-3.8-3.8 2.1-.3 3.5-1.7 3.8-3.8Z"
        fill="currentColor"
        opacity="0.6"
      />
    </svg>
  );
}

export function SnowflakeIcon({ strokeWidth = 1.6, ...props }: IconProps) {
  const arms = [0, 60, 120, 180, 240, 300];

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <g
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {arms.map((angle) => (
          <g key={angle} transform={`rotate(${angle} 12 12)`}>
            <path d="M12 2.6V12" />
            <path d="M12 5.7 14.3 3.4M12 5.7 9.7 3.4" />
            <path d="M12 8.8 14.1 6.7M12 8.8 9.9 6.7" />
          </g>
        ))}
      </g>
      <circle cx="12" cy="12" r="1.7" fill="currentColor" />
    </svg>
  );
}

export function ChampagneIcon({ strokeWidth = 1.55, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <g
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g transform="rotate(8 8 12)">
          <path
            d="M5.2 4.6h5.6l-.65 4.6a2.15 2.15 0 0 1-4.3 0L5.2 4.6Z"
            fill="currentColor"
            fillOpacity="0.07"
          />
          <path d="M8 11.35V18.8M5.6 18.8h4.8" />
          <path d="M6.7 7.1h2.6" opacity="0.55" />
          <circle
            cx="8"
            cy="8.9"
            r="0.55"
            fill="currentColor"
            stroke="none"
            opacity="0.65"
          />
        </g>
        <g transform="rotate(-8 16 12)">
          <path
            d="M13.2 4.6h5.6l-.65 4.6a2.15 2.15 0 0 1-4.3 0l-.65-4.6Z"
            fill="currentColor"
            fillOpacity="0.07"
          />
          <path d="M16 11.35V18.8M13.6 18.8h4.8" />
          <path d="M14.7 7.1h2.6" opacity="0.55" />
          <circle
            cx="16"
            cy="8.9"
            r="0.55"
            fill="currentColor"
            stroke="none"
            opacity="0.65"
          />
        </g>
      </g>
      <g className="text-amber-500 dark:text-amber-300" fill="currentColor">
        <circle cx="10.6" cy="2.8" r="0.75" />
        <circle cx="13.1" cy="2.2" r="0.55" opacity="0.7" />
        <path d="M12 .5c.16.8.6 1.24 1.4 1.4-.8.16-1.24.6-1.4 1.4-.16-.8-.6-1.24-1.4-1.4.8-.16 1.24-.6 1.4-1.4Z" />
      </g>
    </svg>
  );
}

export function MidnightClockIcon({ strokeWidth = 1.55, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <g
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11.6" cy="13.6" r="7.1" />
        <path d="M11.6 13.6V9.5M11.6 13.6l-1.1-3.1" />
        <path
          d="M11.6 8.3v1M11.6 17.9v1M6.3 13.6h1M15.9 13.6h1"
          opacity="0.5"
        />
      </g>
      <circle cx="11.6" cy="13.6" r="1.15" fill="currentColor" />
      <g className="text-amber-500 dark:text-amber-300" fill="currentColor">
        <path d="M19.3 1.3c.22 1.55 1.2 2.53 2.75 2.75-1.55.22-2.53 1.2-2.75 2.75-.22-1.55-1.2-2.53-2.75-2.75 1.55-.22 2.53-1.2 2.75-2.75Z" />
        <circle cx="3.7" cy="6.3" r="0.8" opacity="0.6" />
      </g>
    </svg>
  );
}

export function PartyPopperIcon({ strokeWidth = 1.55, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <g
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3.2 20.8 8.4 10.5l5.1 5.1-10.3 5.2Z" />
        <path d="m6.4 16.4 2.9 1.9M8 13.4l2.9 1.9" opacity="0.55" />
        <path d="M13 9c.8-2.2 2.6-3.4 4.8-2.9M14.5 11.4c2-.4 3.5.3 4.5 2M11.2 7.9c0-1.8.6-3.1 1.7-4" />
      </g>
      <g className="text-amber-500 dark:text-amber-300" fill="currentColor">
        <circle cx="19" cy="4.8" r="0.95" />
        <circle cx="20.7" cy="9.7" r="0.75" opacity="0.7" />
        <circle cx="14.9" cy="3.2" r="0.75" opacity="0.85" />
        <circle cx="19.8" cy="14.4" r="0.6" opacity="0.65" />
        <path d="M17.7 12.5c.18.9.68 1.4 1.58 1.58-.9.18-1.4.68-1.58 1.58-.18-.9-.68-1.4-1.58-1.58.9-.18 1.4-.68 1.58-1.58Z" />
      </g>
    </svg>
  );
}

export function FireworkIcon({ strokeWidth = 1.5, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <g
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      >
        <path d="M12 2.4v3.1M12 18.5v3.1M2.4 12h3.1M18.5 12h3.1" />
        <path
          d="m5.2 5.2 2.2 2.2M16.6 16.6l2.2 2.2M18.8 5.2l-2.2 2.2M7.4 16.6l-2.2 2.2"
          opacity="0.85"
        />
      </g>
      <path
        className="text-amber-500 dark:text-amber-300"
        d="M12 6.4c.42 3.14 2.66 5.38 5.8 5.8-3.14.42-5.38 2.66-5.8 5.8-.42-3.14-2.66-5.38-5.8-5.8 3.14-.42 5.38-2.66 5.8-5.8Z"
        fill="currentColor"
      />
      <g
        className="text-amber-500 dark:text-amber-300"
        fill="currentColor"
        opacity="0.7"
      >
        <circle cx="18.9" cy="3.4" r="0.85" />
        <circle cx="3.6" cy="18.7" r="0.7" />
        <circle cx="19.3" cy="18.4" r="0.55" />
      </g>
    </svg>
  );
}

export function SparklerIcon({ strokeWidth = 1.55, ...props }: IconProps) {
  const tip = { x: 13.6, y: 10.4 };
  const rays = [
    { inner: 2.8, outer: 5.2, angle: 0 },
    { inner: 2.8, outer: 5.2, angle: 90 },
    { inner: 2.8, outer: 5.2, angle: 180 },
    { inner: 2.6, outer: 4.2, angle: 270 },
    { inner: 2.5, outer: 4.5, angle: 45 },
    { inner: 2.5, outer: 4.5, angle: 225 },
    { inner: 2.5, outer: 4.5, angle: 315 },
  ].map(({ inner, outer, angle }) => {
    const rad = (angle * Math.PI) / 180;
    return {
      x1: tip.x + Math.cos(rad) * inner,
      y1: tip.y + Math.sin(rad) * inner,
      x2: tip.x + Math.cos(rad) * outer,
      y2: tip.y + Math.sin(rad) * outer,
    };
  });

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <g
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3.4 20.6 11.6 12.4" opacity="0.85" />
        <path d="M6.2 17.8 8 19.6" opacity="0.5" />
        <path d="M9.4 14.6 11.2 16.4" opacity="0.5" />
      </g>
      <g
        className="text-amber-500 dark:text-amber-300"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      >
        {rays.map((ray, i) => (
          <line key={i} {...ray} />
        ))}
      </g>
      <g className="text-amber-500 dark:text-amber-300" fill="currentColor">
        <circle cx={tip.x} cy={tip.y} r="1.5" />
        <path d="M20.4 2.6c.22 1.52 1.18 2.48 2.7 2.7-1.52.22-2.48 1.18-2.7 2.7-.22-1.52-1.18-2.48-2.7-2.7 1.52-.22 2.48-1.18 2.7-2.7Z" />
        <circle cx="19.8" cy="15.9" r="0.8" opacity="0.7" />
        <circle cx="4.4" cy="6.3" r="0.7" opacity="0.6" />
      </g>
    </svg>
  );
}
