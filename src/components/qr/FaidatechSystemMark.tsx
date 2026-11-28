import { useId, type CSSProperties } from "react";

type FaidatechSystemMarkProps = {
  className?: string;
  size?: number;
  theme?: "light" | "dark";
  dark?: boolean;
  title?: string;
  animate?: boolean;
  animated?: boolean;
};

/** FaiDATech wordmark with a continuous, tapered two-tone growth arrow. */
export default function FaidatechSystemMark({
  className,
  size,
  theme,
  dark = false,
  title,
  animate,
  animated,
}: FaidatechSystemMarkProps) {
  const id = useId().replaceAll(":", "");
  const gradientId = `faidatech-growth-${id}`;
  const animationName = `faidatech-arrow-rise-${id}`;
  const arrowClass = `faidatech-arrow-only-${id}`;
  const shouldAnimate = animate ?? animated ?? false;
  const isDark = theme ? theme === "dark" : dark;
  const navy = isDark ? "#CBD5E1" : "#17324D";
  const green = isDark ? "#34D399" : "#15966A";
  const markStyle: CSSProperties = { maxWidth: "100%", height: "auto" };

  return (
    <svg
      className={className}
      viewBox="0 0 460 240"
      width={size}
      height={size ? Math.round(size * 240 / 460) : undefined}
      style={markStyle}
      role="img"
      aria-label={title ?? "FaiDATech growth mark"}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradientId} x1="15" y1="200" x2="425" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={navy} />
          <stop offset="0.43" stopColor={navy} />
          <stop offset="0.58" stopColor={green} />
          <stop offset="1" stopColor={green} />
        </linearGradient>
        {shouldAnimate ? <style>{`@keyframes ${animationName} { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } } @media (prefers-reduced-motion: reduce) { .${arrowClass} { animation: none !important; clip-path: none !important; } }`}</style> : null}
      </defs>

      {/* A single tapered silhouette prevents a separate arrowhead or split stroke. */}
      <path
        className={shouldAnimate ? arrowClass : undefined}
        d="M18 192 C86 201 208 205 286 188 C328 179 347 150 363 112 C374 86 382 61 397 39 L384 36 L422 8 L429 61 L414 49 C398 78 391 108 379 141 C362 190 339 206 294 216 C213 234 90 220 16 207 Q10 201 18 192 Z"
        fill={`url(#${gradientId})`}
        style={shouldAnimate ? { animation: `${animationName} 2.8s cubic-bezier(0.22, 0.72, 0.24, 1) 120ms both` } : undefined}
      />

      <text
        x="29"
        y="171"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="56"
        fontWeight="750"
        letterSpacing="-2.3"
      >
        <tspan fill={navy}>FaiDA</tspan><tspan fill={green}>Tech</tspan>
      </text>
      <title>{title ?? "FaiDATech growth mark"}</title>
    </svg>
  );
}
