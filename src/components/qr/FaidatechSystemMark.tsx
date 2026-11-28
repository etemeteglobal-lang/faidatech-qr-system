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

  // ??? ??? ???? ??? ???? ?? ?? ???? ?????? ????
  const arrowSweepPath = "M134 156 C172 189 226 179 262 134 C290 98 310 58 332 8";

  // ???? ???? ???
  const arrowBluePath =
    "M134 156 " +
    "C170 183 216 175 248 134 " +
    "C272 104 290 72 306 43 " +
    "L276 43 " +
    "L332 8 " +
    "L325 43 " +
    "C308 78 288 114 260 146 " +
    "C224 186 170 190 134 156 Z";

  // ???? ????? ???
  const arrowGreenPath =
    "M134 156 " +
    "C170 190 224 186 260 146 " +
    "C288 114 308 78 325 43 " +
    "L332 8 " +
    "L353 68 " +
    "L333 56 " +
    "C314 96 292 134 262 166 " +
    "C226 198 172 196 134 156 Z";

  // ???? ?? ?? ???
  const arrowHeadRightPath = "M332 8 L353 68 L333 56 L325 43 Z";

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
            strokeWidth="84"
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
        {/* ??? ???: F, a, D ?? ?? ? i ???? ??? A ?? Tech */}
        <g>
          <text
            x="74"
            y="144"
            fill={colors.navy}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="108"
            fontWeight="700"
            letterSpacing="-2"
          >Fa</text>

          {/* ? "i" ??? ??? ?? ??? ?? ??? (Circle dot) */}
          <rect x="184" y="84" width="17" height="60" rx="1.5" fill={colors.navy} />
          <circle cx="192.5" cy="65" r="9.5" fill={colors.navy} />

          <text
            x="216"
            y="144"
            fill={colors.navy}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="110"
            fontWeight="700"
          >D</text>

          <text
            x="293"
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

        {/* ??? ???? ? D ?? ? A ??? ?? ?? ??? ??? ????? ???? */}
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