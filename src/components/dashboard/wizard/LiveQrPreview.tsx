"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import type { WizardForm } from "@/components/dashboard/wizard/model";
import { getReadableTextColor } from "@/lib/qr/brand-presentation";

type Props = {
  form: WizardForm;
  /** Existing public destination route. When absent, no QR is shown until publication. */
  destinationUrl?: string;
};

type LogoPlacement = WizardForm["profile"]["qrLogoPlacement"];
type DotsStyle = WizardForm["profile"]["qrDots"];
type FrameStyle = WizardForm["profile"]["qrFrame"];

/**
 * Live, scannable QR preview for the restaurant wizard's QR identity section.
 * Encodes the real destination URL with the `qrcode` library and renders the
 * exact matrix through SVG modules so frame, module style, eye color,
 * foreground/background colors and the center/above logo toggle are reflected
 * accurately — mirroring the server renderer in `src/lib/qr/qr-image.ts`.
 */
export default function LiveQrPreview({ form, destinationUrl }: Props) {
  const [matrix, setMatrix] = useState<{ size: number; get: (x: number, y: number) => number } | null>(null);
  const [encodeError, setEncodeError] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const [target, setTarget] = useState("");

  const foreground = form.branding.qrForeground || "#0F172A";
  const background = form.profile.qrPageBackground || "#FFFFFF";
  const eyeColor = form.profile.qrEyeColor || foreground;
  const frame: FrameStyle = form.profile.qrFrame;
  const dots: DotsStyle = form.profile.qrDots;
  const logoPlacement: LogoPlacement = form.restaurant.centerLogo ? "center" : form.profile.qrLogoPlacement;
  const logoUrl = form.branding.logoUrl.trim();
  const brandName = form.branding.brandName.trim() || form.title.trim() || "Restaurant";
  const badgeLabel = (form.restaurant.badgeTemplate || "DINING").toUpperCase();
  const isDraft = !destinationUrl?.trim();

  useEffect(() => {
    let cancelled = false;
    let raw = "";
    try {
      const draftUrl = new URL(window.location.href);
      draftUrl.hash = "restaurant-preview";
      raw = (destinationUrl ?? "").trim() || draftUrl.toString();
      const resolvedTarget = new URL(raw, window.location.origin).toString();
      const qr = QRCode.create(resolvedTarget, { errorCorrectionLevel: "H" });
      if (!cancelled) {
        setTarget(resolvedTarget);
        setMatrix(qr.modules);
        setEncodeError(false);
        setUsingFallback(false);
      }
    } catch {
      if (!cancelled) {
        const fallbackUrl = new URL(window.location.href);
        fallbackUrl.hash = "restaurant-preview";
        const fallbackTarget = fallbackUrl.toString();
        try {
          const fallbackQr = QRCode.create(fallbackTarget, { errorCorrectionLevel: "H" });
          setTarget(fallbackTarget);
          setMatrix(fallbackQr.modules);
          setEncodeError(true);
          setUsingFallback(true);
        } catch {
          setTarget(raw || fallbackTarget);
          setMatrix(null);
          setEncodeError(true);
          setUsingFallback(true);
        }
      }
    }
    return () => {
      cancelled = true;
    };
  }, [destinationUrl]);

  const size = matrix?.size ?? 29;
  const quiet = 4;
  const qrSize = size + quiet * 2;
  const framePad = frame === "none" ? 0 : 4;
  const logoBand = logoPlacement === "above" && logoUrl ? 16 : logoPlacement === "above" ? 12 : 0;
  const viewWidth = qrSize + framePad * 2;
  const viewHeight = qrSize + framePad * 2 + logoBand;
  const qrX = framePad;
  const qrY = framePad + logoBand;
  const frameRadius = frame === "circle" ? Math.min(viewWidth, viewHeight) / 2 : frame === "rounded" ? 6 : frame === "badge" ? 8 : frame === "brand" ? 5 : 0;
  const inFinder = (x: number, y: number) => (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
  const smallScale = dots === "circle" || dots === "round" ? 0.78 : 1;

  const renderModule = (x: number, y: number, color: string, isFinderModule: boolean) => {
    const scale = isFinderModule || dots === "square" ? 1 : smallScale;
    const px = x + (1 - scale) / 2;
    const py = y + (1 - scale) / 2;
    const key = `${x}-${y}-${color}`;
    const style = isFinderModule ? "square" : dots;
    if (style === "diamond") {
      return <polygon key={key} points={`${px + scale / 2},${py} ${px + scale},${py + scale / 2} ${px + scale / 2},${py + scale} ${px},${py + scale / 2}`} fill={color} />;
    }
    if (style === "heart") {
      return (
        <path
          key={key}
          d={`M ${px + scale / 2} ${py + scale} C ${px + scale * 0.34} ${py + scale * 0.78}, ${px} ${py + scale * 0.54}, ${px + scale * 0.1} ${py + scale * 0.28} C ${px + scale * 0.2} ${py - scale * 0.02}, ${px + scale * 0.43} ${py + scale * 0.06}, ${px + scale / 2} ${py + scale * 0.28} C ${px + scale * 0.57} ${py - scale * 0.02}, ${px + scale * 0.98} ${py + scale * 0.02}, ${px + scale * 0.9} ${py + scale * 0.34} C ${px + scale * 0.82} ${py + scale * 0.62}, ${px + scale * 0.62} ${py + scale * 0.84}, ${px + scale / 2} ${py + scale} Z`}
          fill={color}
        />
      );
    }
    if (style === "line") {
      return <rect key={key} x={px} y={py + scale * 0.25} width={scale} height={scale * 0.5} rx={scale * 0.25} fill={color} />;
    }
    const radius = style === "round" || style === "circle" ? scale / 2 : 0;
    return <rect key={key} x={px} y={py} width={scale} height={scale} rx={radius} fill={color} />;
  };

  const cells: React.ReactNode[] = [];
  if (matrix) {
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        if (!matrix.get(x, y)) continue;
        const finder = inFinder(x, y);
        cells.push(renderModule(qrX + quiet + x, qrY + quiet + y, finder ? eyeColor : foreground, finder));
      }
    }
  }

  const logoSize = Math.min(qrSize * 0.16, 12);
  const centerX = qrX + qrSize / 2;
  const centerY = qrY + qrSize / 2;

  return (
    <div className="mt-4 rounded-xl border border-stone-200 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-stone-800">Live QR preview</h4>
          <p className="mt-0.5 text-xs text-stone-500">
            {isDraft ? "Draft preview QR: opens this restaurant editor preview. Publishing assigns and replaces it with the public /r/ route." : usingFallback ? "The public destination could not be encoded; the scannable fallback below opens this editor preview." : "This code encodes the actual public restaurant route shown below."}
          </p>
        </div>
        <span className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[9px] font-bold tracking-wide text-stone-600">{badgeLabel}</span>
      </div>

      <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex min-h-56 items-center justify-center rounded-xl bg-stone-100 p-4">
          {!matrix && !encodeError ? <p role="status" className="text-xs text-stone-500">Generating {isDraft ? "draft preview" : "public route"} QR…</p> : null}
          {matrix ? <div className="relative w-full max-w-56">
            <svg viewBox={`0 0 ${viewWidth} ${viewHeight}`} role="img" aria-label={`Live QR preview for ${brandName}`} className="block h-auto w-full" shapeRendering="crispEdges">
              <rect width={viewWidth} height={viewHeight} fill={background} />
              {frame !== "none" ? (
                <rect x="0.5" y="0.5" width={viewWidth - 1} height={viewHeight - 1} rx={frameRadius} fill="none" stroke={eyeColor} strokeWidth={frame === "brand" || frame === "badge" ? 1.6 : 1} />
              ) : null}
              <rect x={qrX} y={qrY} width={qrSize} height={qrSize} fill={background} />
              {cells}
              {logoPlacement === "center" ? (
                <g>
                  <rect x={centerX - logoSize * 0.72} y={centerY - logoSize * 0.72} width={logoSize * 1.44} height={logoSize * 1.44} rx="1.6" fill={background} stroke={eyeColor} strokeWidth="0.4" />
                  {logoUrl ? (
                    <image href={logoUrl} x={centerX - logoSize / 2} y={centerY - logoSize / 2} width={logoSize} height={logoSize} preserveAspectRatio="xMidYMid meet" />
                  ) : (
                    <text x={centerX} y={centerY} textAnchor="middle" dominantBaseline="central" fontSize={logoSize * 0.55} fontWeight="800" fill={foreground} fontFamily="Arial, sans-serif">
                      {(brandName.trim().slice(0, 1) || "R").toUpperCase()}
                    </text>
                  )}
                </g>
              ) : null}
              {logoPlacement === "above" ? (
                <g>
                  {logoUrl ? (
                    <image href={logoUrl} x={viewWidth / 2 - logoSize / 2} y={framePad + Math.max(0, (logoBand - logoSize) / 2)} width={logoSize} height={logoSize} preserveAspectRatio="xMidYMid meet" />
                  ) : (
                    <text x={viewWidth / 2} y={framePad + logoBand / 2} textAnchor="middle" dominantBaseline="central" fontSize="4.5" fontWeight="800" fill={foreground} fontFamily="Arial, sans-serif">
                      {(brandName.trim().slice(0, 2) || "FT").toUpperCase()}
                    </text>
                  )}
                </g>
              ) : null}
            </svg>
            {frame === "badge" ? (
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em]" style={{ backgroundColor: eyeColor, color: getReadableTextColor(eyeColor) }}>
                Scan me
              </span>
            ) : null}
          </div> : null}
        </div>

        <div className="space-y-2 text-xs text-stone-600">
          {target ? <p className="break-all"><span className="font-semibold text-stone-800">{isDraft || usingFallback ? "Preview destination: " : "Encodes: "}</span><span className="font-mono">{target}</span></p> : null}
          <p>
            <span className="font-semibold text-stone-800">Background:</span> <span className="font-mono">{background.toUpperCase()}</span>
          </p>
          <p>
            <span className="font-semibold text-stone-800">Modules:</span> <span className="font-mono">{foreground.toUpperCase()}</span> · <span className="capitalize">{dots}</span>
          </p>
          <p>
            <span className="font-semibold text-stone-800">Eyes / frame:</span> <span className="font-mono">{eyeColor.toUpperCase()}</span> · <span className="capitalize">{frame}</span>
          </p>
          <p>
            <span className="font-semibold text-stone-800">Logo:</span> {logoPlacement === "none" ? "Hidden" : logoPlacement === "above" ? "Above QR" : "Center"}
          </p>
          {encodeError ? <p role="alert" className="text-rose-700">The public URL could not be encoded; this preview remains scannable and targets the editor preview instead.</p> : null}
        </div>
      </div>
    </div>
  );
}
