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
  const arrowMaskId = `faidatech-arrow-mask-${useId().replace(/:/g, "")}`;
  const colors = theme === "dark"
    ? { navy: "#8CC7FF", green: "#8FD49A", arrowBlue: "#75B8F5", arrowGreen: "#83CF91", cutout: "#020617" }
    : { navy: "#143C64", green: "#3F7D4C", arrowBlue: "#143C64", arrowGreen: "#3F7D4C", cutout: "#FFFFFF" };
  const arrowSweepPath = "M152 162 C172 192 204 202 238 194 C274 184 298 134 323 76 C329 56 332 34 332 12";
  const arrowBodyGreenPath = "M152 162 C175 196 212 206 248 196 C284 185 312 132 346 48 L323 76 C298 134 274 184 238 194 C204 202 172 192 152 162 Z";
  const arrowBodyBluePath = "M152 162 C169 186 196 195 226 188 C258 178 282 132 309 78 L294 82 C272 128 250 168 220 179 C194 188 170 180 152 162 Z";
  const arrowHeadGreenPath = "M332 12 L361 76 L340 62 L309 58 L325 53 Z";
  const arrowHeadBluePath = "M332 12 L285 52 L309 58 L325 53 Z";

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
          from { stroke-dashoffset: 400; }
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
          stroke-dasharray: 400;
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

      <g className={animate ? "faidatech-logo-settle" : undefined}>
        <g className={animate ? "faidatech-wordmark-enter" : undefined}>
          <text
            x="75"
            y="145"
            fill={colors.navy}
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="112"
            fontWeight="600"
            letterSpacing="-3"
            textLength="203"
            lengthAdjust="spacingAndGlyphs"
          >FaiD</text>

          <text
            x="278"
            y="145"
            fill={colors.green}
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="112"
            fontWeight="600"
            letterSpacing="-2"
            textLength="77"
            lengthAdjust="spacingAndGlyphs"
          >A</text>

          <text
            x="369"
            y="145"
            fill={colors.green}
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="112"
            fontWeight="600"
            letterSpacing="-3"
            textLength="216"
            lengthAdjust="spacingAndGlyphs"
          >Tech</text>
        </g>

        <mask id={arrowMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="661" height="213">
          <rect width="661" height="213" fill="black" />
          <path
            d={arrowSweepPath}
            fill="none"
            stroke="white"
            strokeWidth="88"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={animate ? "400" : undefined}
            strokeDashoffset={animate ? "400" : "0"}
            className={animate ? "faidatech-arrow-draw" : undefined}
          />
        </mask>

        <g mask={`url(#${arrowMaskId})`}>
          <g fill="none" stroke={colors.cutout} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={arrowBodyGreenPath} />
            <path d={arrowBodyBluePath} />
            <path d={arrowHeadGreenPath} />
            <path d={arrowHeadBluePath} />
          </g>
          <path d={arrowBodyGreenPath} fill={colors.arrowGreen} />
          <path d={arrowBodyBluePath} fill={colors.arrowBlue} />
          <path d={arrowHeadGreenPath} fill={colors.arrowGreen} />
          <path d={arrowHeadBluePath} fill={colors.arrowBlue} />
        </g>
      </g>
    </svg>
  );
}