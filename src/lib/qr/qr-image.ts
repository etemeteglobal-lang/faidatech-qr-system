import { isIP } from "node:net";
import QRCode from "qrcode";
import sharp from "sharp";
import { isQrForegroundContrastSafe } from "@/lib/qr/brand";
import { getPublicQrUrl } from "@/lib/qr/short-code";

type LogoPlacement = "none" | "center" | "above";
type DotStyle = "square" | "round" | "small" | "large" | "styled" | "circle" | "diamond" | "heart" | "line";
type FrameStyle = "none" | "square" | "rounded" | "badge" | "circle" | "brand";

function customContrastRatio(foreground: string, background: string): number {
  const luminance = (hex: string) => {
    const channels = hex.slice(1).match(/.{2}/g)?.map((part) => Number.parseInt(part, 16) / 255) ?? [];
    const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return 0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0);
  };
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

function optionsFor(qrForeground?: string, qrBackground?: string, qrEyeColor?: string, allowCustomContrast = false) {
  const page = qrBackground ?? "#FFFFFF";
  if (!/^#[0-9A-Fa-f]{6}$/.test(page)) throw new Error("QR background color must be a #RRGGBB value.");
  const foreground = qrForeground ?? "#0F172A";
  const foregroundSafe = allowCustomContrast ? customContrastRatio(foreground, page) >= 4.5 : isQrForegroundContrastSafe(foreground);
  if (!/^#[0-9A-Fa-f]{6}$/.test(foreground) || !foregroundSafe) {
    throw new Error(`QR foreground color must have at least 4.5:1 contrast against ${allowCustomContrast ? "the selected QR background" : "white"}.`);
  }
  const eyes = qrEyeColor ?? foreground;
  const eyesSafe = allowCustomContrast ? customContrastRatio(eyes, page) >= 4.5 : isQrForegroundContrastSafe(eyes);
  if (!/^#[0-9A-Fa-f]{6}$/.test(eyes) || !eyesSafe) {
    throw new Error(`QR eye and frame color must have at least 4.5:1 contrast against ${allowCustomContrast ? "the selected QR background" : "white"}.`);
  }
  return { foreground, eyes, page };
}

function allowedLogoHost(url: URL): boolean {
  if (url.protocol !== "https:" || url.username || url.password || isIP(url.hostname)) return false;
  const configured = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  if (!configured) return false;
  try { return url.hostname.toLowerCase() === new URL(configured).hostname.toLowerCase(); } catch { return false; }
}

async function loadLogo(urlValue?: string): Promise<{ data: Buffer; mime: string } | null> {
  if (!urlValue) return null;
  try {
    const url = new URL(urlValue);
    if (!allowedLogoHost(url)) return null;
    const response = await fetch(url, { signal: AbortSignal.timeout(5000), redirect: "error" });
    if (!response.ok) return null;
    const mime = response.headers.get("content-type")?.split(";")[0].toLowerCase() ?? "";
    if (!["image/png", "image/jpeg", "image/webp"].includes(mime)) return null;
    if (Number(response.headers.get("content-length") ?? 0) > 3 * 1024 * 1024) return null;
    const data = Buffer.from(await response.arrayBuffer());
    if (data.length > 3 * 1024 * 1024) return null;
    const normalized = await sharp(data, { limitInputPixels: 20_000_000 }).png().toBuffer();
    return { data: normalized, mime: "image/png" };
  } catch { return null; }
}

function validDotStyle(value?: string): DotStyle {
  return ["square", "round", "small", "large", "styled", "circle", "diamond", "heart", "line"].includes(value ?? "") ? value as DotStyle : "square";
}

function validFrameStyle(value?: string): FrameStyle {
  return ["none", "square", "rounded", "badge", "circle", "brand"].includes(value ?? "") ? value as FrameStyle : "none";
}

function isFinderModule(x: number, y: number, size: number) {
  return (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
}

function renderModule(x: number, y: number, scale: number, dots: DotStyle, color: string) {
  const px = x + (1 - scale) / 2;
  const py = y + (1 - scale) / 2;
  if (dots === "diamond") return `<polygon points="${px + scale / 2},${py} ${px + scale},${py + scale / 2} ${px + scale / 2},${py + scale} ${px},${py + scale / 2}" fill="${color}"/>`;
  if (dots === "heart") return `<path d="M ${px + scale / 2} ${py + scale} C ${px + scale * .34} ${py + scale * .78}, ${px} ${py + scale * .54}, ${px + scale * .1} ${py + scale * .28} C ${px + scale * .2} ${py - scale * .02}, ${px + scale * .43} ${py + scale * .06}, ${px + scale / 2} ${py + scale * .28} C ${px + scale * .7} ${py - scale * .02}, ${px + scale * .98} ${py + scale * .02}, ${px + scale * .9} ${py + scale * .34} C ${px + scale * .82} ${py + scale * .62}, ${px + scale * .62} ${py + scale * .84}, ${px + scale / 2} ${py + scale} Z" fill="${color}"/>`;
  if (dots === "line") return `<rect x="${px}" y="${py + scale * .25}" width="${scale}" height="${scale * .5}" rx="${scale * .25}" fill="${color}"/>`;
  const radius = dots === "round" || dots === "circle" ? scale / 2 : dots === "styled" ? scale * .18 : 0;
  return `<rect x="${px}" y="${py}" width="${scale}" height="${scale}" rx="${radius}" fill="${color}"/>`;
}

async function makeQrSvg(shortCode: string, qrForeground?: string, qrBackground?: string, logoUrl?: string, placement: LogoPlacement = "none", dotStyle?: string, frameStyle?: string, qrEyeColor?: string, allowCustomContrast = false, outputWidth?: number, canonicalSlug?: string | null): Promise<string> {
  const { foreground, eyes, page } = optionsFor(qrForeground, qrBackground, qrEyeColor, allowCustomContrast);
  const dots = validDotStyle(dotStyle);
  const frame = validFrameStyle(frameStyle);
  const qr = QRCode.create(getPublicQrUrl(shortCode, canonicalSlug), { errorCorrectionLevel: "H" });
  const matrix = qr.modules;
  const quiet = 4;
  const qrSize = matrix.size + quiet * 2;
  const framePad = frame === "none" ? 0 : 4;
  const logo = placement === "none" ? null : await loadLogo(logoUrl);
  const logoSize = logo ? Math.min(qrSize * 0.16, 12) : 0;
  const logoBand = logo && placement === "above" ? logoSize + 6 : 0;
  const viewWidth = qrSize + framePad * 2;
  const viewHeight = qrSize + framePad * 2 + logoBand;
  const qrX = framePad;
  const qrY = framePad + logoBand;
  const background = `<rect width="${viewWidth}" height="${viewHeight}" fill="${page}"/>`;
  const frameRadius = frame === "circle" ? Math.min(viewWidth, viewHeight) / 2 : frame === "rounded" ? 3 : frame === "badge" ? 5 : frame === "brand" ? 4 : 0;
  const frameMarkup = frame === "none" ? "" : `<rect x="0.5" y="0.5" width="${viewWidth - 1}" height="${viewHeight - 1}" rx="${frameRadius}" fill="none" stroke="${eyes}" stroke-width="${frame === "brand" || frame === "badge" ? 1.2 : 0.7}"/>`;
  const quietZone = `<rect x="${qrX}" y="${qrY}" width="${qrSize}" height="${qrSize}" fill="${allowCustomContrast ? page : "#FFFFFF"}"/>`;
  const cells: string[] = [];
  const smallScale = dots === "small" ? 0.62 : dots === "round" || dots === "circle" ? 0.78 : dots === "styled" ? 0.86 : 1;
  for (let y = 0; y < matrix.size; y += 1) {
    for (let x = 0; x < matrix.size; x += 1) {
      if (!matrix.get(x, y)) continue;
      const finder = isFinderModule(x, y, matrix.size);
      const scale = finder || dots === "large" || dots === "square" ? 1 : smallScale;
      cells.push(renderModule(qrX + quiet + x, qrY + quiet + y, scale, finder ? "square" : dots, finder ? eyes : foreground));
    }
  }
  let logoMarkup = "";
  if (logo) {
    const uri = `data:${logo.mime};base64,${logo.data.toString("base64")}`;
    if (placement === "center") {
      const centerX = qrX + qrSize / 2;
      const centerY = qrY + qrSize / 2;
      logoMarkup = `<rect x="${centerX - logoSize * .72}" y="${centerY - logoSize * .72}" width="${logoSize * 1.44}" height="${logoSize * 1.44}" rx="1.2" fill="#FFFFFF"/><image href="${uri}" x="${centerX - logoSize / 2}" y="${centerY - logoSize / 2}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet"/>`;
    } else if (placement === "above") {
      const logoY = framePad + Math.max(0, (logoBand - logoSize) / 2);
      logoMarkup = `<image href="${uri}" x="${(viewWidth - logoSize) / 2}" y="${logoY}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet"/>`;
    }
  }
  // Vector export carries only a clean viewBox (scales crisply at any print size);
  // raster exports pass an explicit pixel width so sharp renders at full resolution.
  const sizeAttrs = outputWidth ? ` width="${outputWidth}" height="${Math.round(outputWidth * viewHeight / viewWidth)}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${viewWidth} ${viewHeight}"${sizeAttrs} role="img" aria-label="Scannable QR code"><title>Scannable QR code</title>${background}${frameMarkup}${quietZone}${cells.join("")}${logoMarkup}</svg>`;
}

const QR_PNG_EXPORT_SIZE = 4096;
const QR_PNG_FALLBACK_SIZE = 1024;
const QR_PREVIEW_SIZE = 720;
const QR_RASTER_TIMEOUT_SECONDS = 20;

async function rasterizeQrPng(svg: string, width: number): Promise<Buffer> {
  return sharp(Buffer.from(svg), { limitInputPixels: Math.max(width * width * 4, 1) })
    .timeout({ seconds: QR_RASTER_TIMEOUT_SECONDS })
    .png({ compressionLevel: 6, adaptiveFiltering: true })
    .toBuffer();
}

export async function generateQrImageDataUrl(shortCode: string, qrForeground?: string, qrBackground?: string, logoUrl?: string, placement: LogoPlacement = "none", dotStyle?: string, frameStyle?: string, qrEyeColor?: string, allowCustomContrast = false, canonicalSlug?: string | null): Promise<string> {
  // Saved-screen preview stays compact; print resolution is reserved for PNG export.
  const svg = await makeQrSvg(shortCode, qrForeground, qrBackground, logoUrl, placement, dotStyle, frameStyle, qrEyeColor, allowCustomContrast, QR_PREVIEW_SIZE, canonicalSlug);
  const png = await rasterizeQrPng(svg, QR_PREVIEW_SIZE);
  return `data:image/png;base64,${png.toString("base64")}`;
}
export async function generateQrPng(shortCode: string, qrForeground?: string, qrBackground?: string, logoUrl?: string, placement: LogoPlacement = "none", dotStyle?: string, frameStyle?: string, qrEyeColor?: string, allowCustomContrast = false, canonicalSlug?: string | null): Promise<Buffer> {
  // Print-grade 4K PNG rendered directly from the styled vector artwork (dot/eye
  // shapes, frame, colors, quiet zone, embedded logo, H error correction intact).
  // Bounded rasterization: on timeout/memory pressure fall back to 1024px rather
  // than failing the download.
  try {
    const svg = await makeQrSvg(shortCode, qrForeground, qrBackground, logoUrl, placement, dotStyle, frameStyle, qrEyeColor, allowCustomContrast, QR_PNG_EXPORT_SIZE, canonicalSlug);
    return await rasterizeQrPng(svg, QR_PNG_EXPORT_SIZE);
  } catch {
    const svg = await makeQrSvg(shortCode, qrForeground, qrBackground, logoUrl, placement, dotStyle, frameStyle, qrEyeColor, allowCustomContrast, QR_PNG_FALLBACK_SIZE, canonicalSlug);
    return rasterizeQrPng(svg, QR_PNG_FALLBACK_SIZE);
  }
}
export async function generateQrSvg(shortCode: string, qrForeground?: string, qrBackground?: string, logoUrl?: string, placement: LogoPlacement = "none", dotStyle?: string, frameStyle?: string, qrEyeColor?: string, allowCustomContrast = false, canonicalSlug?: string | null): Promise<string> {
  return makeQrSvg(shortCode, qrForeground, qrBackground, logoUrl, placement, dotStyle, frameStyle, qrEyeColor, allowCustomContrast, undefined, canonicalSlug);
}
