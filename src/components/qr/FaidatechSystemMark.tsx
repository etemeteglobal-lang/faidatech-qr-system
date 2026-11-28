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

  // ??? ??? ???? ???? ?? ?????? ?? ?? ??? ?? ?? ?????? ????
  const arrowSweepPath = "M135 156 C172 188 226 178 262 134 C290 98 310 58 332 10";

  // ???? ???? ??? (D? ???? ??? ??????? ??? ??? ????? ???????)
  const arrowBluePath =
    "M135 156 " +
    "C172 182 218 174 250 134 " +
    "C274 104 292 72 308 44 " +
    "L278 44 " +
    "L332 10 " +
    "L325 44 " +
    "C309 78 289 114 261 146 " +
    "C225 186 172 190 135 156 Z";

  // ???? ????? ??? (? A ?? ???? ?????)
  const arrowGreenPath =
    "M135 156 " +
    "C172 190 225 186 261 146 " +
    "C289 114 309 78 325 44 " +
    "L332 10 " +
    "L353 68 " +
    "L334 56 " +
    "C315 96 293 134 263 166 " +
    "C227 198 173 196 135 156 Z";

  // ???? ?? ?? ???
  const arrowHeadRightPath = "M332 10 L353 68 L334 56 L325 44 Z";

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
            strokeWidth="88"
            strokeLinecap="butt"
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
            x="74"
            y="144"
            fill={colors.navy}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="108"
            fontWeight="700"
            letterSpacing="-2"
          >Fai</text>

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
            x="377"
            y="144"
            fill={colors.green}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="106"
            fontWeight="600"
            letterSpacing="-1.5"
          >Tech</text>
        </g>

        {/* ??? ???? ? D ?? ? A ?? ???? ?? ??? ????? ???? */}
        <g mask={`url(#${arrowRevealMaskId})`}>
          <g fill="none" stroke={colors.cutout} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round">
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