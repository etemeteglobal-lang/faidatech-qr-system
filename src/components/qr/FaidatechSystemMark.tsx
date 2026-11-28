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
    : { navy: "#0C385E", green: "#3E7C4B", arrowBlue: "#0C385E", arrowGreen: "#3E7C4B", cutout: "#FFFFFF" };

  // ???? ????? ???? (??? ??? ?? ?? ?? ??? ?? ????)
  const arrowSweepPath = "M138 164 C176 190 226 178 262 136 C290 102 310 64 332 12";

  // ???? ???? ??? (D? ????? ????? ?? ??? ?? ??????? ?? ?????)
  const arrowBluePath =
    "M138 164 " +
    "C174 184 218 173 250 134 " +
    "C275 104 293 72 310 42 " +
    "L276 42 " +
    "L332 12 " +
    "L324 52 " +
    "C307 84 287 116 259 146 " +
    "C225 182 175 188 138 164 Z";

  // ???? ????? ??? (?????? ?? ???? ?A ?? ???? ?????)
  const arrowGreenPath =
    "M138 164 " +
    "C175 188 225 182 259 146 " +
    "C287 116 307 84 324 52 " +
    "L332 12 " +
    "L354 68 " +
    "L334 57 " +
    "C315 95 293 131 263 161 " +
    "C227 195 175 194 138 164 Z";

  // ???? ?? ?? ???
  const arrowHeadRightPath = "M332 12 L354 68 L334 57 L324 52 Z";

  // ? D ?? ? A ???? ?? ?? ???? ????? ????
  const letterCutoutPath =
    "M244 142 C270 112 290 78 308 44 " +
    "M264 158 C290 126 310 90 326 54";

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
          from { stroke-dashoffset: 340; }
          to { stroke-dashoffset: 0; }
        }
        .faidatech-arrow-draw {
          stroke-dasharray: 340;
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
            strokeWidth="76"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="340"
            strokeDasharray={animate ? "340" : undefined}
            strokeDashoffset={animate ? "340" : "0"}
            className={animate ? "faidatech-arrow-draw" : undefined}
          />
        </mask>
      </defs>

      <g>
        {/* ??? ??? ???? ?? ????? */}
        <g>
          <text
            x="72"
            y="144"
            fill={colors.navy}
            fontFamily="'Montserrat', 'Century Gothic', 'Futura', Arial, sans-serif"
            fontSize="108"
            fontWeight="700"
            letterSpacing="-2"
          >Fai</text>

          <text
            x="212"
            y="144"
            fill={colors.navy}
            fontFamily="'Montserrat', 'Century Gothic', 'Futura', Arial, sans-serif"
            fontSize="110"
            fontWeight="700"
          >D</text>

          <text
            x="293"
            y="144"
            fill={colors.green}
            fontFamily="'Montserrat', 'Century Gothic', 'Futura', Arial, sans-serif"
            fontSize="108"
            fontWeight="700"
          >A</text>

          <text
            x="375"
            y="144"
            fill={colors.green}
            fontFamily="'Montserrat', 'Century Gothic', 'Futura', Arial, sans-serif"
            fontSize="106"
            fontWeight="600"
            letterSpacing="-1.5"
          >Tech</text>
        </g>

        {/* ? D ?? ? A ?? ?? ???? ?? ???? */}
        <path
          d={letterCutoutPath}
          fill="none"
          stroke={colors.cutout}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* ??? ???? ???? ??? */}
        <g mask={`url(#${arrowRevealMaskId})`}>
          <path d={arrowBluePath} fill={colors.arrowBlue} />
          <path d={arrowGreenPath} fill={colors.arrowGreen} />
          <path d={arrowHeadRightPath} fill={colors.arrowGreen} />
        </g>
      </g>
    </svg>
  );
}