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

  // ??? ? D ?? ???? ? D ?? ? A ???? ??? ???? ?????? ??? ?? ?? ??????? ????
  const arrowSweepPath = "M172 178 C204 194 242 184 274 146 C298 116 315 78 331 14";

  // ???? ???? ??? (D? ??? ???? ?????? ??? ?? ?? ????)
  const arrowBluePath =
    "M172 178 " +
    "C202 190 236 180 262 146 " +
    "C284 118 299 88 311 58 " +
    "L284 58 " +
    "L331 14 " +
    "L326 54 " +
    "C313 88 296 122 271 154 " +
    "C240 192 202 194 172 178 Z";

  // ???? ????? ??? (A? ???? ?????? ??? ?? ?? ?????)
  const arrowGreenPath =
    "M172 178 " +
    "C202 194 240 192 271 154 " +
    "C296 122 313 88 326 54 " +
    "L331 14 " +
    "L354 72 " +
    "L335 58 " +
    "C318 98 299 134 273 166 " +
    "C241 200 202 198 172 178 Z";

  // ???? ?? ?? ???
  const arrowHeadRightPath = "M331 14 L354 72 L335 58 L326 54 Z";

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
          animation: faidatech-arrow-grow 1.15s cubic-bezier(.25,.8,.25,1) 200ms both;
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
            strokeWidth="74"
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

          {/* ???? D ?? A ??????? ??? ???? ??? ?????? */}
          <text
            x="212"
            y="144"
            fill={colors.navy}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="110"
            fontWeight="700"
          >D</text>

          <text
            x="295"
            y="144"
            fill={colors.green}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="108"
            fontWeight="700"
          >A</text>

          <text
            x="375"
            y="144"
            fill={colors.green}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="106"
            fontWeight="600"
            letterSpacing="-1.5"
          >Tech</text>
        </g>

        {/* ??? ???? ? D ?? ? A ??? ?? ?? ??? ????? ???? */}
        <g mask={`url(#${arrowRevealMaskId})`}>
          <g fill="none" stroke={colors.cutout} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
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