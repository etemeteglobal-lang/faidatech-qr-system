import type { Metadata } from "next";
import { cache } from "react";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { headers } from "next/headers";
import { ApiError } from "@/lib/api/errors";
import { ensurePostgresConfigured, prisma } from "@/lib/prisma";
import PublicQrExperience from "@/components/qr/PublicQrExperience";
import PublicVisitorLayout from "@/components/qr/PublicVisitorLayout";
import PublicErrorCard from "@/components/i18n/PublicErrorCard";
import type { MessageKey } from "@/i18n/messages";
import { parseDestinationPayload } from "@/lib/qr/payload-schemas";
import { scheduleQrScan } from "@/lib/qr/scan-logging";
import { shouldHidePublicPromoFooter } from "@/lib/billing/public-footer";
import { normalizePublicSlug, isReservedPublicSlug, isValidPublicSlugPath } from "@/lib/qr/public-slug";
import QuickLinkRedirectTransition from "@/components/qr/QuickLinkRedirectTransition";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

type SlugResolution = {
  qrCode: {
    id: string;
    organizationId: string;
    campaignId: string | null;
    shortCode: string;
    slug: string | null;
    title: string;
    description: string | null;
    destinationType: "LANDING_PAGE" | "URL" | "VCARD" | "MENU" | "TOURISM_AUDIO" | "PDF" | "SECTOR_PROFILE";
    payload: unknown;
    isActive: boolean;
    expiresAt: Date | null;
    deletedAt: Date | null;
  };
  historical: boolean;
};

const resolvePublicSlug = cache(async (slug: string): Promise<SlugResolution | null> => {
  ensurePostgresConfigured();
  const select = {
    id: true,
    organizationId: true,
    campaignId: true,
    shortCode: true,
    slug: true,
    title: true,
    description: true,
    destinationType: true,
    payload: true,
    isActive: true,
    expiresAt: true,
    deletedAt: true,
  } as const;

  const current = await prisma.qRCode.findUnique({ where: { slug }, select });
  if (current) return { qrCode: current, historical: false };

  const previous = await prisma.qRCodeSlugHistory.findUnique({
    where: { slug },
    select: { qrCode: { select } },
  });
  return previous ? { qrCode: previous.qrCode, historical: true } : null;
});

function validSlug(value: string): string | null {
  if (!isValidPublicSlugPath(value)) return null;
  const normalized = normalizePublicSlug(value);
  if (!normalized || isReservedPublicSlug(normalized)) return null;
  return normalized;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = validSlug(rawSlug);
  if (!slug) return { title: "Not found" };
  try {
    const resolution = await resolvePublicSlug(slug);
    if (!resolution || !resolution.qrCode.isActive || resolution.qrCode.deletedAt || (resolution.qrCode.expiresAt && resolution.qrCode.expiresAt <= new Date())) {
      return { title: "Not found" };
    }
    return {
      title: resolution.qrCode.title,
      ...(resolution.qrCode.description ? { description: resolution.qrCode.description } : {}),
    };
  } catch {
    return { title: "FaidATech — Dynamic QR Operations" };
  }
}

export default async function VanityQrPage({ params }: PageProps) {
  const { slug: rawSlug } = await params;
  const slug = validSlug(rawSlug);
  if (!slug) notFound();
  if (rawSlug !== slug) permanentRedirect(`/${slug}`);

  let resolution: SlugResolution | null;
  try {
    resolution = await resolvePublicSlug(slug);
  } catch (error) {
    const messageKey: MessageKey = error instanceof ApiError && error.code === "database_not_configured"
      ? "visitor.preparing"
      : "error.databaseUnavailable";
    return <PublicErrorCard messageKey={messageKey} />;
  }
  if (!resolution) notFound();

  const { qrCode } = resolution;
  if (!qrCode.isActive || qrCode.deletedAt || (qrCode.expiresAt && qrCode.expiresAt <= new Date())) notFound();
  if (resolution.historical) {
    permanentRedirect(qrCode.slug ? `/${qrCode.slug}` : `/r/${encodeURIComponent(qrCode.shortCode)}`);
  }

  let payload;
  try {
    payload = parseDestinationPayload(qrCode.destinationType, qrCode.payload);
  } catch {
    return <PublicErrorCard messageKey="visitor.destinationNeedsUpdate" />;
  }

  const requestHeaders = await headers();
  scheduleQrScan(qrCode, new Headers(requestHeaders));

  if (qrCode.destinationType === "URL" && "url" in payload) {
    if (payload.quickLink === true) {
      return <QuickLinkRedirectTransition destination={payload.url} title={qrCode.title} />;
    }
    redirect(payload.url);
  }
  if (qrCode.destinationType === "PDF" && "fileUrl" in payload) redirect(payload.fileUrl);

  const hidePromotionalFooter = await shouldHidePublicPromoFooter(qrCode.organizationId);
  return (
    <PublicVisitorLayout wide={qrCode.destinationType === "SECTOR_PROFILE"} hidePromotionalFooter={hidePromotionalFooter} title={qrCode.title} localizedContent={qrCode.destinationType === "SECTOR_PROFILE" ? undefined : payload.localizedContent} branding={payload.branding}>
      <PublicQrExperience
        shortCode={qrCode.shortCode}
        title={qrCode.title}
        destinationType={qrCode.destinationType}
        payload={payload}
      />
    </PublicVisitorLayout>
  );
}
