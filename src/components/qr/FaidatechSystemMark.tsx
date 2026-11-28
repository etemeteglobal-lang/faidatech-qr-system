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
  const dClipMaskId = `faidatech-d-mask-${uid}`;

  const colors = theme === "dark"
    ? { navy: "#8CC7FF", green: "#8FD49A", arrowBlue: "#75B8F5", arrowGreen: "#83CF91", cutout: "#020617" }
    : { navy: "#103B66", green: "#417E4E", arrowBlue: "#103B66", arrowGreen: "#417E4E", cutout: "#FFFFFF" };

  // ? Animation ???? ????
  const arrowSweepPath = "M138 158 C178 192 232 182 268 134 C294 98 312 58 331 12";

  // 1. ???? ???? ??? (? "a" ?? ?? ?? ???? ??? ??? ??)
  const arrowBluePath =
    "M138 156 " +
    "C172 182 216 174 248 134 " +
    "C272 104 290 72 305 44 " +
    "L279 44 " +
    "L331 10 " +
    "L324 44 " +
    "C308 78 288 114 260 146 " +
    "C224 186 172 190 138 156 Z";

  // 2. ????? ???? ??? + ? "A" ??? ??? (???? ?? ?? ?????? ??? ?? "A" ??? ?? ???!)
  const arrowGreenWithAPath =
    // ???? ?? ??? ??? ?? (????? ???)
    "M138 156 " +
    "C172 190 224 186 260 146 " +
    "C288 114 308 78 324 44 " +
    "L331 10 " +
    // ???? ?? ??? ?? ??
    "L352 68 " +
    "L333 56 " +
    // ?? "A" ?? ??? ????? ????
    "L324 76 " +
    "L358 144 " +
    "L338 144 " +
    "L330 126 " +
    "L301 126 " +
    "L293 144 " +
    "L280 144 " +
    // ???? ????? ????? ??? ?? ??? ????
    "C246 188 182 198 138 156 Z " +
    // ? "A" ??? ??? (Counter)
    "M316 93 L307 112 L324 112 Z";

  // ? "D" ???? ???? ???? ??? ??? ????? ??????? ???
  const dSliceMaskPath =
    "M130 156 C168 186 218 178 252 136 C276 106 294 72 310 42 L345 42 L345 195 L130 195 Z";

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
        @keyframes faidatech-wordmark-enter {
          0% { opacity: 0; transform: translateY(9px) scale(.9); }
          68% { opacity: 1; transform: translateY(-1px) scale(1.04); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes faidatech-arrow-sweep {
          from { stroke-dashoffset: 420; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes faidatech-logo-settle {
          0% { transform: scale(1); }
          62% { transform: scale(1.04); }
          100% { transform: scale(1); }
        }
        .faidatech-logo-settle {
          transform-box: fill-box;
          transform-origin: center;
          animation: faidatech-logo-settle 360ms cubic-bezier(.2,.75,.25,1) 1.68s both;
        }
        .faidatech-wordmark-enter {
          transform-box: fill-box;
          transform-origin: center;
          animation: faidatech-wordmark-enter 460ms cubic-bezier(.2,.75,.25,1) both;
        }
        .faidatech-arrow-draw {
          stroke-dasharray: 420;
          animation: faidatech-arrow-sweep 1.1s cubic-bezier(.2,.75,.25,1) 460ms both;
        }
        @media (prefers-reduced-motion: reduce) {
          .faidatech-logo-settle,
          .faidatech-wordmark-enter {
            animation: none;
            opacity: 1;
            transform: none;
          }
          .faidatech-arrow-draw {
            animation: none;
            stroke-dashoffset: 0;
          }
        }
      `}</style> : null}

      <defs>
        {/* ? "D" ???? ???? ??? ????? ??? */}
        <mask id={dClipMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="661" height="213">
          <rect width="661" height="213" fill="white" />
          <path d={dSliceMaskPath} fill="black" />
        </mask>

        {/* ? Animation */}
        <mask id={arrowMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="661" height="213">
          <rect width="661" height="213" fill="black" />
          <path
            d={arrowSweepPath}
            fill="none"
            stroke="white"
            strokeWidth="140"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={animate ? "420" : undefined}
            strokeDashoffset={animate ? "420" : "0"}
            className={animate ? "faidatech-arrow-draw" : undefined}
          />
        </mask>
      </defs>

      <g className={animate ? "faidatech-logo-settle" : undefined}>
        <g className={animate ? "faidatech-wordmark-enter" : undefined}>
          {/* F a i (??????? ?? ???? F ????? a ?? i ??? ????) */}
          <text
            x="74"
            y="144"
            fill={colors.navy}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="108"
            fontWeight="700"
            letterSpacing="-2"
          >Fai</text>

          {/* D (???? ??? ??? ?????) */}
          <g mask={`url(#${dClipMaskId})`}>
            <text
              x="217"
              y="144"
              fill={colors.navy}
              fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
              fontSize="108"
              fontWeight="700"
            >D</text>
          </g>

          {/* Tech (?? ?? ???? ????) */}
          <text
            x="368"
            y="144"
            fill={colors.green}
            fontFamily="'Montserrat', 'Futura', 'Century Gothic', Arial, sans-serif"
            fontSize="106"
            fontWeight="600"
            letterSpacing="-1.5"
          >Tech</text>
        </g>

        {/* ???? ???? ?? ????? (+ A) ??? */}
        <g mask={`url(#${arrowMaskId})`}>
          <path d={arrowGreenWithAPath} fill={colors.arrowGreen} fillRule="evenodd" />
          <path d={arrowBluePath} fill={colors.arrowBlue} />
        </g>
      </g>
    </svg>
  );
}