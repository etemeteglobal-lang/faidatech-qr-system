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
    : { navy: "#133E68", green: "#3E7B4B", arrowBlue: "#133E68", arrowGreen: "#3E7B4B", cutout: "#FFFFFF" };

  // ? Animation ???? ????
  const arrowSweepPath = "M154 166 C188 188 228 176 260 138 C288 104 310 66 333 24";

  // ??? ?? ??? ???? ???? ??? (???? ??? ?? ??)
  const arrowBluePath = "M154 166 C182 180 212 170 238 140 C264 110 286 78 308 46 L284 44 L334 12 L333 26 C312 64 290 102 262 136 C230 174 188 186 154 166 Z";

  // ??? ?? ??? ????? ???? ??? (???? ??? ?? ??)
  const arrowGreenPath = "M154 166 C190 192 234 182 270 144 C298 114 322 78 345 43 L362 56 L334 12 L333 26 C312 64 290 102 262 136 C230 174 188 186 154 166 Z";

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

      <g className={animate ? "faidatech-logo-settle" : undefined}>
        <g className={animate ? "faidatech-wordmark-enter" : undefined}>
          {/* FaiD */}
          <text
            x="72"
            y="144"
            fill={colors.navy}
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="110"
            fontWeight="700"
            letterSpacing="-2.5"
            textLength="202"
            lengthAdjust="spacingAndGlyphs"
          >FaiD</text>

          {/* A - ???? ?? ????? ?????? ??? ?? ?? ???? */}
          <text
            x="284"
            y="144"
            fill={colors.green}
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="110"
            fontWeight="700"
            textLength="76"
            lengthAdjust="spacingAndGlyphs"
          >A</text>

          {/* Tech */}
          <text
            x="374"
            y="144"
            fill={colors.green}
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="110"
            fontWeight="600"
            letterSpacing="-2"
            textLength="214"
            lengthAdjust="spacingAndGlyphs"
          >Tech</text>
        </g>

        <mask id={arrowMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="661" height="213">
          <rect width="661" height="213" fill="black" />
          <path
            d={arrowSweepPath}
            fill="none"
            stroke="white"
            strokeWidth="96"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={animate ? "420" : undefined}
            strokeDashoffset={animate ? "420" : "0"}
            className={animate ? "faidatech-arrow-draw" : undefined}
          />
        </mask>

        <g mask={`url(#${arrowMaskId})`}>
          {/* ????? ???? ?? ??? (Outer Cutout Only) */}
          <g fill="none" stroke={colors.cutout} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
            <path d={arrowBluePath} />
            <path d={arrowGreenPath} />
          </g>

          {/* ???? ???? ???? (?? ??? ?????) */}
          <path d={arrowBluePath} fill={colors.arrowBlue} />
          <path d={arrowGreenPath} fill={colors.arrowGreen} />
        </g>
      </g>
    </svg>
  );
}