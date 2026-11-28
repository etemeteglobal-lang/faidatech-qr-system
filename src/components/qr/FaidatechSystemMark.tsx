import { useId } from "react";

type FaidatechSystemMarkProps = {
  /** Rendered logo height in pixels; the wordmark keeps its wide brand ratio. */
  size?: number;
  theme?: "light" | "dark";
  className?: string;
  title?: string;
  animate?: boolean;
};

export default function FaidatechSystemMark({
  size = 48,
  theme = "light",
  className,
  title,
  animate = false,
}: FaidatechSystemMarkProps) {
  const uid = useId().replace(/:/g, "");
  const arrowRevealMaskId = `faidatech-arrow-reveal-${uid}`;
  const arrowSplitClipId = `faidatech-arrow-split-${uid}`;

  const colors = theme === "dark"
    ? { navy: "#8CC7FF", green: "#8FD49A", arrowBlue: "#75B8F5", arrowGreen: "#83CF91", cutout: "#020617" }
    : { navy: "#0B375D", green: "#3E7D4B", arrowBlue: "#0B375D", arrowGreen: "#3E7D4B", cutout: "#FFFFFF" };

  // ???? ????? ???? (??? ??? ??? ?? ?? ????)
  const arrowCenterlinePath =
    "M134 160 " +
    "C173 193 228 182 265 136 " +
    "C293 101 313 63 332 8";

  // ???? ????? ??? ??? (??? ???? ?? ??? ?? ????)
  const arrowFullShapePath =
    "M134 160 " +
    "C172 194 228 184 266 138 " +
    "C294 104 314 68 326 42 " +
    "L274 42 " +
    "L332 8 " +
    "L358 70 " +
    "L335 57 " +
    "C318 96 294 134 264 166 " +
    "C226 202 172 198 134 160 Z";

  // ???????? ???? ????? ????? (50%) ??? ???? clipPath
  const arrowLeftHalfClipPath =
    "M134 160 " +
    "C173 193 228 182 265 136 " +
    "C293 101 313 63 332 8 " +
    "L250 0 L60 0 L60 220 L134 160 Z";

  return (
    <svg
      width={size * (661 / 213)}
      height={size}
      viewBox="0 0 661 213"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {animate ? <style>{`
        @keyframes faidatech-arrow-grow {
          from { stroke-dashoffset: 360; }
          to { stroke-dashoffset: 0; }
        }
        .faidatech-arrow-draw {
          stroke-dasharray: 360;
          animation: faidatech-arrow-grow 1.15s cubic-bezier(.25,.8,.25,1) 150ms both;
        }
        @media (prefers-reduced-motion: reduce) {
          .faidatech-arrow-draw {
            animation: none;
            stroke-dashoffset: 0;
          }
        }
      `}</style> : null}

      <defs>
        <mask id={arrowRevealMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="661" height="213">
          <rect width="661" height="213" fill="black" />
          <path
            d={arrowCenterlinePath}
            fill="none"
            stroke="white"
            strokeWidth="98"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="360"
            strokeDasharray={animate ? "360" : undefined}
            strokeDashoffset={animate ? "360" : "0"}
            className={animate ? "faidatech-arrow-draw" : undefined}
          />
        </mask>

        <clipPath id={arrowSplitClipId}>
          <path d={arrowLeftHalfClipPath} />
        </clipPath>
      </defs>

      <g mask={`url(#${arrowRevealMaskId})`}>
        {/* ??? (50%) ??? - ????? */}
        <path d={arrowFullShapePath} fill={colors.arrowGreen} />

        {/* ??? (50%) ??? - ???? (??????? ???? ????) */}
        <path
          d={arrowFullShapePath}
          fill={colors.arrowBlue}
          clipPath={`url(#${arrowSplitClipId})`}
        />
      </g>
    </svg>
  );
}