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

  const colors = theme === "dark"
    ? { navy: "#8CC7FF", green: "#8FD49A", arrowBlue: "#75B8F5", arrowGreen: "#83CF91", cutout: "#020617" }
    : { navy: "#103B66", green: "#3F7D4C", arrowBlue: "#103B66", arrowGreen: "#3F7D4C", cutout: "#FFFFFF" };

  // A smooth sweep keeps the arrow clear of the D/A while following the wordmark.
  const arrowSweepPath = "M143 156 C179 183 219 178 253 145 C284 115 310 62 331 10";

  // Navy half of the arrow; the small quadratic at the tail gives it a soft finish.
  const arrowBluePath =
    "M143 156 " +
    "Q140 153 143 150 " +
    "C178 179 215 172 247 140 " +
    "C278 109 305 56 331 10 " +
    "L339 37 " +
    "C315 79 292 119 261 150 " +
    "C229 182 192 188 158 171 " +
    "Q149 166 143 156 Z";

  // Green half continues the same curve and forms the right side of the arrowhead.
  const arrowGreenPath =
    "M143 156 " +
    "C177 184 219 182 253 151 " +
    "C286 121 311 78 339 37 " +
    "L351 68 " +
    "L332 57 " +
    "C312 99 290 137 263 164 " +
    "C234 193 203 199 178 188 " +
    "C163 182 151 171 143 156 Z";

  // ???? ?? ?? ???
  const arrowHeadRightPath = "M329 10 L350 68 L331 56 L322 44 Z";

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
          from { stroke-dashoffset: 100; }
          to { stroke-dashoffset: 0; }
        }
        .faidatech-arrow-draw {
          stroke-dasharray: 100;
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
            d={arrowSweepPath}
            fill="none"
            stroke="white"
            strokeWidth="72"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="100"
            strokeDasharray={animate ? "100" : undefined}
            strokeDashoffset={animate ? "100" : "0"}
            className={animate ? "faidatech-arrow-draw" : undefined}
          />
        </mask>
      </defs>

      <g>
        {/* Fai ???? ? i ??? ?? ??? ????? ????? */}
        <g>
          <text
            x="74"
            y="144"
            fill={colors.navy}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="108"
            fontWeight="700"
            letterSpacing="-2"
          >Fai</text>

          {/* ???? D ?? A ???? ?????? */}
          <text
            x="213"
            y="144"
            fill={colors.navy}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="110"
            fontWeight="700"
          >D</text>

          <text
            x="289"
            y="144"
            fill={colors.green}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="108"
            fontWeight="700"
          >A</text>

          <text
            x="371"
            y="144"
            fill={colors.green}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="106"
            fontWeight="600"
            letterSpacing="-1.5"
          >Tech</text>
        </g>

        {/* A restrained background keyline separates the arrow from the D and A. */}
        <g mask={`url(#${arrowRevealMaskId})`}>
          <g fill="none" stroke={colors.cutout} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
            <path d={arrowBluePath} />
            <path d={arrowGreenPath} />
            <path d={arrowHeadRightPath} />
          </g>

          <path d={arrowBluePath} fill={colors.arrowBlue} />
          <path d={arrowGreenPath} fill={colors.arrowGreen} />
          <path d={arrowHeadRightPath} fill={colors.arrowGreen} />
        </g>
      </g>
    </svg>
  );
}
