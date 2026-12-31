import type { Metadata } from "next";
import { headers } from "next/headers";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { ApiError } from "@/lib/api/errors";
import { ensurePostgresConfigured, prisma } from "@/lib/prisma";
import PublicQrExperience from "@/components/qr/PublicQrExperience";
import PublicVisitorLayout from "@/components/qr/PublicVisitorLayout";
import PublicErrorCard from "@/components/i18n/PublicErrorCard";
import type { MessageKey } from "@/i18n/messages";
import { menuPayloadSchema, parseDestinationPayload } from "@/lib/qr/payload-schemas";
import { scheduleQrScan } from "@/lib/qr/scan-logging";
import { SHORT_CODE_PATTERN } from "@/lib/qr/short-code";
import { shouldHidePublicPromoFooter } from "@/lib/billing/public-footer";
import QuickLinkRedirectTransition from "@/components/qr/QuickLinkRedirectTransition";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ shortCode: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type PublicMenuItem = {
  id?: string | number;
  slug?: string;
  name: string;
  category: string;
  priceETB: number;
  currency?: string;
  description?: string;
  imageUrl?: string;
  imageUrls?: string[];
  dynamicAttributes?: {
    variants?: Record<string, string[]>;
    slots?: Record<string, string[]>;
  };
};

const getActiveQrCode = cache(async (shortCode: string) => {
  ensurePostgresConfigured();
  return prisma.qRCode.findFirst({
    where: {
      shortCode,
      isActive: true,
      deletedAt: null,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    select: {
      id: true,
      organizationId: true,
      campaignId: true,
      shortCode: true,
      title: true,
      destinationType: true,
      payload: true,
    },
  });
});

function firstSearchValue(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function shortPhotoList(item: PublicMenuItem): string[] {
  const sources = item.imageUrls?.length ? item.imageUrls : item.imageUrl ? [item.imageUrl] : [];
  return [...new Set(sources.filter((url) => typeof url === "string" && url.trim()).map((url) => url.trim()))].slice(0, 3);
}

function stableHash(value: string): string {
  let hash = 5381;
  for (let index = 0; index < value.length; index += 1) hash = ((hash << 5) + hash + value.charCodeAt(index)) >>> 0;
  return hash.toString(36);
}

function fallbackItemKey(item: PublicMenuItem): string {
  const key = JSON.stringify([
    item.category.trim().toLocaleLowerCase(),
    item.name.trim().toLocaleLowerCase(),
    String(item.priceETB),
    (item.currency || "ETB").toUpperCase(),
    shortPhotoList(item).map(stableHash),
  ]);
  return stableHash(key);
}

function matchesItemLink(item: PublicMenuItem, linkedId: string): boolean {
  const id = item.id === undefined || item.id === null ? "" : String(item.id).trim();
  const slug = typeof item.slug === "string" ? item.slug.trim() : "";
  return id === linkedId || slug === linkedId || slug.toLocaleLowerCase() === linkedId.toLocaleLowerCase() || fallbackItemKey(item) === linkedId;
}

function itemRateUnit(item: PublicMenuItem): string {
  const variants = item.dynamicAttributes?.variants;
  const slots = item.dynamicAttributes?.slots;
  return variants?.rateUnit?.[0]?.trim() || slots?.rateUnit?.[0]?.trim() || "";
}

function formatItemPrice(item: PublicMenuItem): string {
  const currency = item.currency || "ETB";
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 }).format(item.priceETB);
  } catch {
    return `${currency} ${item.priceETB}`;
  }
}

function requestOrigin(requestHeaders: Headers): URL | null {
  const forwardedHost = requestHeaders.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || requestHeaders.get("host")?.split(",")[0]?.trim();
  if (!host) return null;
  const forwardedProtocol = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  const protocol = forwardedProtocol === "http" || forwardedProtocol === "https"
    ? forwardedProtocol
    : /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host) ? "http" : "https";
  try {
    const origin = new URL(`${protocol}://${host}`);
    return origin.protocol === "http:" || origin.protocol === "https:" ? origin : null;
  } catch {
    return null;
  }
}

function absoluteImageUrl(imageUrl: string | undefined, origin: URL | null): string | undefined {
  if (!imageUrl?.trim()) return undefined;
  try {
    const absolute = new URL(imageUrl.trim());
    return absolute.protocol === "http:" || absolute.protocol === "https:" ? absolute.toString() : undefined;
  } catch {
    if (!origin) return undefined;
    try {
      const absolute = new URL(imageUrl.trim(), origin);
      return absolute.protocol === "http:" || absolute.protocol === "https:" ? absolute.toString() : undefined;
    } catch {
      return undefined;
    }
  }
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const [{ shortCode }, query] = await Promise.all([params, searchParams]);
  const defaultTitle = "FaidATech — Dynamic QR Operations";
  const defaultDescription = "A tenant-aware platform for creating and resolving dynamic QR experiences.";
  const defaultMetadata: Metadata = {
    title: defaultTitle,
    description: defaultDescription,
  };
  if (!SHORT_CODE_PATTERN.test(shortCode)) return defaultMetadata;

  let qrCode;
  try {
    qrCode = await getActiveQrCode(shortCode);
  } catch {
    return defaultMetadata;
  }
  if (!qrCode) return defaultMetadata;

  const linkedIds = [firstSearchValue(query.item), firstSearchValue(query.product)].filter(Boolean);
  let matchedItem: PublicMenuItem | undefined;
  if (linkedIds.length && qrCode.destinationType === "MENU") {
    const parsedMenu = menuPayloadSchema.safeParse(qrCode.payload);
    if (parsedMenu.success) {
      const items = parsedMenu.data.categories.flatMap((category) => category.items.map((item) => ({ ...item, category: category.name }))) as PublicMenuItem[];
      matchedItem = items.find((item) => linkedIds.some((linkedId) => matchesItemLink(item, linkedId)));
    }
  }

  if (!matchedItem) {
    const pageTitle = qrCode.title || defaultTitle;
    const pageDescription = qrCode.title ? `Open ${qrCode.title} on FaidATech.` : defaultDescription;
    return {
      title: pageTitle,
      description: pageDescription,
      openGraph: {
        type: "website",
        title: pageTitle,
        description: pageDescription,
      },
    };
  }

  const requestHeaders = await headers();
  const origin = requestOrigin(requestHeaders);
  const imageUrl = absoluteImageUrl(shortPhotoList(matchedItem)[0], origin);
  const rateUnit = itemRateUnit(matchedItem);
  const description = [matchedItem.description?.trim(), rateUnit ? `Rate: ${rateUnit}` : ""]
    .filter(Boolean)
    .join(" · ")
    .slice(0, 240) || matchedItem.category;
  const title = `${matchedItem.name} · ${formatItemPrice(matchedItem)}`;

  return {
    ...(origin ? { metadataBase: origin } : {}),
    title,
    description,
    openGraph: {
      type: "website",
      title,
      description,
      ...(imageUrl ? { images: [{ url: imageUrl, alt: matchedItem.name }] } : {}),
    },
  };
}

export default async function PublicQrPage({ params }: PageProps) {
  const { shortCode } = await params;
  if (!SHORT_CODE_PATTERN.test(shortCode)) notFound();

  let qrCode;
  try {
    qrCode = await getActiveQrCode(shortCode);
  } catch (error) {
    const messageKey: MessageKey = error instanceof ApiError && error.code === "database_not_configured"
      ? "visitor.preparing"
      : "error.databaseUnavailable";
    return <PublicErrorCard messageKey={messageKey} />;
  }

  if (!qrCode) notFound();

  let payload;
  try {
    payload = parseDestinationPayload(qrCode.destinationType, qrCode.payload);
  } catch {
    return <PublicErrorCard messageKey="visitor.destinationNeedsUpdate" />;
  }

  const requestHeaders = await headers();
  scheduleQrScan(qrCode, new Headers(requestHeaders));

  if (qrCode.destinationType === "URL" && "url" in payload) {
    if (payload.quickLink === true) return <QuickLinkRedirectTransition destination={payload.url} title={qrCode.title} />;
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
