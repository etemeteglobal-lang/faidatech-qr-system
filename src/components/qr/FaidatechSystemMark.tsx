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
    : { navy: "#0B375D", green: "#3E7D4B", arrowBlue: "#0B375D", arrowGreen: "#3E7D4B", cutout: "#FFFFFF" };

  // ???? ????? ???? (??? ??? ??? ?? ?? ????)
  const arrowSweepPath = "M134 160 C174 192 228 180 264 134 C292 98 312 58 332 8";

  // ????? ??? ??? ????? ??? ?????? ??? (??? ???? ?? ?? ????)
  const arrowOuterPath =
    "M134 160 " +
    "C172 194 228 184 266 138 " +
    "C294 104 314 68 326 42 " +
    "L274 42 " +
    "L332 8 " +
    "L358 70 " +
    "L335 57 " +
    "C318 96 294 134 264 166 " +
    "C226 202 172 198 134 160 Z";

  // ????? ???? (50% / 50%) ????? ????? ???? (??? ??? ??? ?? ?? 332,8)
  const arrowSplitLinePath =
    "M134 160 " +
    "C173 193 228 182 265 136 " +
    "C293 101 313 63 332 8";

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
          from { stroke-dashoffset: 360; }
          to { stroke-dashoffset: 0; }
        }
        .faidatech-arrow-draw {
          stroke-dasharray: 360;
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
            strokeWidth="96"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="360"
            strokeDasharray={animate ? "360" : undefined}
            strokeDashoffset={animate ? "360" : "0"}
            className={animate ? "faidatech-arrow-draw" : undefined}
          />
        </mask>
      </defs>

      <g>
        {/* Fai (???? - ???? ???? ???????) */}
        <g fill={colors.navy}>
          {/* F */}
          <path d="M72 60 H138 V78 H92 V97 H130 V115 H92 V148 H72 Z" />
          {/* a */}
          <path d="M165 84 C181 84 191 92 191 106 V148 H174 V141 C170 146 163 149 155 149 C143 149 135 142 135 131 C135 119 145 113 163 113 H174 V106 C174 99 170 96 162 96 C155 96 150 98 145 102 L139 90 C147 86 155 84 165 84 Z M174 124 H165 C156 124 152 127 152 131 C152 135 156 138 161 138 C168 138 172 134 174 129 Z" />
          {/* i */}
          <circle cx="206" cy="69" r="9.5" />
          <rect x="197" y="86" width="18" height="62" />
        </g>

        {/* D (????) */}
        <path
          d="M223 60 H256 C282 60 298 78 298 104 C298 130 282 148 256 148 H223 Z M242 78 V130 H255 C271 130 280 120 280 104 C280 88 271 78 255 78 Z"
          fill={colors.navy}
        />

        {/* ???? ??? ???? ????? ????? ?????? ?? ??? (cutout) */}
        <path
          d={arrowOuterPath}
          fill="none"
          stroke={colors.cutout}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* A (?????) */}
        <path
          d="M327 60 H347 L377 148 H357 L351 128 H322 L316 148 H296 Z M327 112 H346 L336.5 82 Z"
          fill={colors.green}
        />

        {/* Tech (?????) */}
        <g fill={colors.green}>
          {/* T */}
          <path d="M382 60 H440 V78 H420 V148 H402 V78 H382 Z" />
          {/* e */}
          <path d="M463 84 C481 84 491 95 491 114 V120 H450 C452 130 458 135 467 135 C473 135 478 133 483 128 L490 139 C484 145 475 149 465 149 C446 149 433 136 433 116 C433 96 446 84 463 84 Z M450 109 H475 C474 101 469 96 463 96 C456 96 452 101 450 109 Z" />
          {/* c */}
          <path d="M525 84 C536 84 543 88 548 95 L537 105 C533 100 529 97 524 97 C514 97 508 105 508 116 C508 127 514 135 524 135 C529 135 534 132 538 127 L549 138 C543 145 535 149 524 149 C505 149 492 136 492 116 C492 96 505 84 525 84 Z" />
          {/* h */}
          <path d="M556 56 H573 V92 C577 87 583 84 591 84 C604 84 612 92 612 107 V148 H595 V111 C595 103 591 98 584 98 C578 98 573 103 573 111 V148 H556 Z" />
        </g>

        {/* ??? ???? ??? ??? ?? ?? ?50% / 50% ???? ???? */}
        <g mask={`url(#${arrowRevealMaskId})`}>
          {/* ????? ???? ??? (??????) */}
          <path d={arrowOuterPath} fill={colors.arrowGreen} />
          {/* ??? 50% ??? (?????) */}
          <path
            d={arrowOuterPath}
            fill={colors.arrowBlue}
            clipPath="polygon(0% 0%, 51% 0%, 51% 100%, 0% 100%)"
          />
          {/* ???? ????? ???? ??? ??? ?? 50/50% ??????? */}
          <path
            d={arrowSplitLinePath}
            fill="none"
            stroke={colors.arrowBlue}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
}