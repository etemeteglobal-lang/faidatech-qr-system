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

  // ??? ??? ???? ? D ?? ? A ???? ???? ???? ?? ?? ??????? ????
  const arrowSweepPath = "M138 156 C174 186 225 176 260 134 C287 100 307 60 329 10";

  // ???? ???? ??? (? D ?? ??? ???)
  const arrowBluePath =
    "M138 156 " +
    "C172 182 215 174 246 134 " +
    "C270 104 288 72 303 44 " +
    "L274 44 " +
    "L329 10 " +
    "L322 44 " +
    "C306 78 286 114 258 146 " +
    "C223 186 172 190 138 156 Z";

  // ???? ????? ??? (? A ?? ????)
  const arrowGreenPath =
    "M138 156 " +
    "C172 190 223 186 258 146 " +
    "C286 114 306 78 322 44 " +
    "L329 10 " +
    "L350 68 " +
    "L331 56 " +
    "C312 96 290 134 260 166 " +
    "C225 198 173 196 138 156 Z";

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

        {/* ??? ???? ? D ?? ? A ??? ?? ?? ??? ????? ???? */}
        <g mask={`url(#${arrowRevealMaskId})`}>
          <g fill="none" stroke={colors.cutout} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round">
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