import { z } from "zod";
import { ApiError, apiErrorResponse } from "@/lib/api/errors";
import { ensurePostgresConfigured, prisma } from "@/lib/prisma";
import { parseDestinationPayload } from "@/lib/qr/payload-schemas";
import { SHORT_CODE_PATTERN } from "@/lib/qr/short-code";

const shortCodeSchema = z.string().regex(SHORT_CODE_PATTERN);
export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ shortCode: string }>;
};

function escapeVCard(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\r\n|\n|\r/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export async function GET(request: Request, context: RouteContext): Promise<Response> {
  try {
    ensurePostgresConfigured();
    const shortCode = shortCodeSchema.parse((await context.params).shortCode);
    const numberOnly = new URL(request.url).searchParams.get("numberOnly") === "1";
    const qrCode = await prisma.qRCode.findFirst({
      where: {
        shortCode,
        isActive: true,
        deletedAt: null,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
      select: { title: true, destinationType: true, payload: true },
    });

    if (!qrCode || (qrCode.destinationType !== "VCARD" && qrCode.destinationType !== "SECTOR_PROFILE")) {
      throw new ApiError(404, "vcard_not_found", "This contact card is unavailable.");
    }

    const payload = parseDestinationPayload(qrCode.destinationType, qrCode.payload);
    const isSectorProfile = qrCode.destinationType === "SECTOR_PROFILE";
    const fields = payload as unknown as Record<string, unknown>;
    const text = (key: string) => typeof fields[key] === "string" ? (fields[key] as string).trim() : "";
    const firstName = text("firstName");
    const lastName = text("lastName");
    const fullName = text("fullName") || `${firstName} ${lastName}`.trim() || text("organization") || qrCode.title || "FaidATech contact";
    const nameParts = fullName.split(/\s+/).filter(Boolean);
    const contactFirstName = firstName || nameParts[0] || "";
    const contactLastName = lastName || nameParts.slice(1).join(" ");
    const phone = text("phone");
    if (numberOnly && !phone) throw new ApiError(404, "phone_not_found", "This contact card does not include a phone number.");
    const socialLinks = Array.isArray(fields.socialLinks)
      ? fields.socialLinks.filter((link): link is { platform: string; url: string } => typeof link === "object" && link !== null && "platform" in link && "url" in link && typeof link.platform === "string" && typeof link.url === "string")
      : [];
    const verificationImages = Array.isArray(fields.verificationImages)
      ? fields.verificationImages.flatMap((image) => typeof image === "object" && image !== null && "imageUrl" in image && typeof image.imageUrl === "string" && /^https?:\/\//i.test(image.imageUrl.trim()) ? [image.imageUrl.trim()] : [])
      : /^https?:\/\//i.test(text("verificationImageUrl")) ? [text("verificationImageUrl")] : [];
    const lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${escapeVCard(contactLastName)};${escapeVCard(contactFirstName)};;;`,
      `FN:${escapeVCard(fullName)}`,
      ...(phone ? [`TEL;TYPE=CELL:${escapeVCard(phone)}`] : []),
      ...(!numberOnly && text("organization") ? [`ORG:${escapeVCard(text("organization"))}`] : []),
      ...(!numberOnly && (isSectorProfile ? text("role") : text("jobTitle")) ? [`TITLE:${escapeVCard(isSectorProfile ? text("role") : text("jobTitle"))}`] : []),
      ...(!numberOnly && text("email") ? [`EMAIL;TYPE=INTERNET:${escapeVCard(text("email"))}`] : []),
      ...(!numberOnly && text("website") ? [`URL:${escapeVCard(text("website"))}`] : []),
      ...(!numberOnly && text("locationMapUrl") ? [`URL;TYPE=MAP:${escapeVCard(text("locationMapUrl"))}`] : []),
      ...(!numberOnly && (text("location") || text("address")) ? [`ADR;TYPE=WORK:;;${escapeVCard(text("location") || text("address"))};;;;`] : []),
      ...(!numberOnly && (text("shortBio") || text(isSectorProfile ? "bio" : "description")) ? [`NOTE:${escapeVCard(text("shortBio") || text(isSectorProfile ? "bio" : "description"))}`] : []),
      ...(!numberOnly ? verificationImages.map((imageUrl) => `PHOTO;VALUE=URI:${escapeVCard(imageUrl)}`) : []),
      ...(!numberOnly ? socialLinks.map((link) => `X-SOCIALPROFILE;TYPE=${escapeVCard(link.platform)}:${escapeVCard(link.url)}`) : []),
      ...(!numberOnly && Array.isArray(fields.portfolioItems) ? fields.portfolioItems.flatMap((item) => {
        if (typeof item !== "object" || item === null || !("imageUrl" in item) || !("caption" in item) || typeof item.imageUrl !== "string" || typeof item.caption !== "string" || !item.imageUrl.trim() || !item.caption.trim()) return [];
        return [`X-PORTFOLIO:${escapeVCard(item.imageUrl)}`, `X-PORTFOLIO-CAPTION:${escapeVCard(item.caption)}`];
      }) : []),
      "END:VCARD",
    ];

    return new Response(`${lines.join("\r\n")}\r\n`, {
      headers: {
        "Content-Type": "text/vcard; charset=utf-8",
        "Content-Disposition": `attachment; filename="faidatech-${numberOnly ? "number" : "contact"}-${shortCode}.vcf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
