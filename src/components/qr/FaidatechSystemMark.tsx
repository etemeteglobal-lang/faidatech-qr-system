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
  const arrowMaskId = `faidatech-arrow-mask-${uid}`;
  const gapCutoutMaskId = `faidatech-gap-cutout-${uid}`;

  const colors = theme === "dark"
    ? { navy: "#8CC7FF", green: "#8FD49A", arrowBlue: "#75B8F5", arrowGreen: "#83CF91", cutout: "#020617" }
    : { navy: "#103B66", green: "#3F7D4C", arrowBlue: "#103B66", arrowGreen: "#3F7D4C", cutout: "#FFFFFF" };

  // ???? ??? ??? ?? ?? ??? ?? ????? ??? ????? ???? ????
  const arrowSweepPath = "M138 156 C174 188 226 178 262 134 C290 98 310 58 331 10";

  // ???? ???? ???
  const arrowBluePath =
    "M138 156 " +
    "C172 182 216 174 248 134 " +
    "C272 104 290 72 305 44 " +
    "L276 44 " +
    "L331 10 " +
    "L324 44 " +
    "C308 78 288 114 260 146 " +
    "C224 186 172 190 138 156 Z";

  // ????? ???? ???
  const arrowGreenPath =
    "M138 156 " +
    "C172 190 224 186 260 146 " +
    "C288 114 308 78 324 44 " +
    "L331 10 " +
    "L352 68 " +
    "L333 56 " +
    "C314 96 292 134 262 166 " +
    "C226 198 174 196 138 156 Z";

  // ???? ?? ?? ???
  const arrowHeadRightPath = "M331 10 L352 68 L333 56 L324 44 Z";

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
        @keyframes faidatech-arrow-sweep {
          from { stroke-dashoffset: 1000; }
          to { stroke-dashoffset: 0; }
        }
        .faidatech-arrow-draw {
          stroke-dasharray: 1000;
          animation: faidatech-arrow-sweep 1.2s cubic-bezier(.22,.78,.28,1) 120ms both;
        }
        @media (prefers-reduced-motion: reduce) {
          .faidatech-arrow-draw {
            animation: none;
            stroke-dashoffset: 0;
          }
        }
      `}</style> : null}

      <defs>
        {/* ? mask ??? ???? ???? ?????? stroke-dasharray ??? ????? ??? sweep */}
        <mask id={arrowMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="661" height="213">
          <rect width="661" height="213" fill="black" />
          <path
            d={arrowSweepPath}
            fill="none"
            stroke="white"
            strokeWidth="135"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="1000"
            strokeDasharray={animate ? "1000" : undefined}
            strokeDashoffset={animate ? "1000" : "0"}
            className={animate ? "faidatech-arrow-draw" : undefined}
          />
        </mask>

        {/* ???? ?? ????? ???? ?? ???? ????? */}
        <mask id={gapCutoutMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="661" height="213">
          <rect width="661" height="213" fill="white" />
          <g fill="none" stroke="black" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
            <path d={arrowBluePath} />
            <path d={arrowGreenPath} />
          </g>
        </mask>
      </defs>

      <g>
        {/* ???? ??????? ????? ??? ?????? D ??? ???? ????? ??????? */}
        <g mask={`url(#${gapCutoutMaskId})`}>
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
            x="216"
            y="144"
            fill={colors.navy}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="110"
            fontWeight="700"
          >D</text>

          <text
            x="292"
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

        {/* ??? ?? ?? ???? ???? ??? ???? */}
        <g mask={`url(#${arrowMaskId})`}>
          <path d={arrowBluePath} fill={colors.arrowBlue} />
          <path d={arrowGreenPath} fill={colors.arrowGreen} />
          <path d={arrowHeadRightPath} fill={colors.arrowGreen} />
        </g>
      </g>
    </svg>
  );
}