import { z } from "zod";
import { brandIdentitySchema, isQrForegroundContrastSafe } from "@/lib/qr/brand";
import { isLocaleCode, uniqueLocaleCodes, type LocaleCode } from "@/i18n/registry";
import { profileFieldTypes, sectorOptions } from "@/lib/profile/sectors";
import { businessSectorIds } from "@/lib/qr/businessSectors";

const webUrl = z
  .string()
  .url()
  .refine((value) => {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  }, "URL must use HTTP or HTTPS.");

const optionalText = (max = 500) => z.string().trim().max(max).optional();

const localizedFieldMapSchema = z
  .record(z.string().trim().min(1).max(160).regex(/^[A-Za-z0-9_.:\[\]-]+$/), z.string().trim().max(20000))
  .refine((fields) => Object.keys(fields).length <= 200, "At most 200 localized field overrides are allowed.");

export const localizedTextOverrideSchema = z
  .object({
    title: optionalText(160),
    description: optionalText(5000),
    summary: optionalText(1500),
    body: optionalText(10000),
    buttonLabel: optionalText(60),
    displayName: optionalText(160),
    fields: localizedFieldMapSchema.optional(),
  })
  .strict();

export const localizedContentSchema = z
  .record(z.string(), localizedTextOverrideSchema)
  .superRefine((content, context) => {
    if (Object.keys(content).length > uniqueLocaleCodes.length) {
      context.addIssue({ code: "custom", message: "Localized content supports at most 13 locales." });
    }
    for (const locale of Object.keys(content)) {
      if (!isLocaleCode(locale)) {
        context.addIssue({ code: "custom", path: [locale], message: `Unsupported localized content locale: ${locale}.` });
      }
    }
  })
  .optional();

export const destinationTypeSchema = z.enum([
  "LANDING_PAGE",
  "URL",
  "VCARD",
  "MENU",
  "TOURISM_AUDIO",
  "PDF",
  "SECTOR_PROFILE",
]);

const sectorIdSchema = z.enum(sectorOptions.map((sector) => sector.id) as [string, ...string[]]);
const profileFieldTypeSchema = z.enum(profileFieldTypes.map((field) => field.id) as [string, ...string[]]);
const profileUrl = webUrl.optional();

type ProfileShowcaseChildPayload = {
  title?: string;
  description?: string;
  imageUrl?: string;
  price?: number;
  currency?: string;
  badge?: string;
  link?: string;
  children?: ProfileShowcaseChildPayload[];
  attachments?: { url: string; fileName: string; mimeType: string; fileSizeBytes?: number }[];
};

const profileShowcaseChildSchema: z.ZodType<ProfileShowcaseChildPayload> = z.lazy(() => z.object({
  title: optionalText(180),
  description: optionalText(1200),
  imageUrl: profileUrl,
  price: z.number().finite().nonnegative().optional(),
  currency: z.string().trim().max(12).optional(),
  badge: optionalText(80),
  link: profileUrl,
  children: profileShowcaseChildSchema.array().max(20).optional(),
  attachments: z.array(z.object({ url: webUrl, fileName: z.string().trim().min(1).max(255), mimeType: z.string().trim().max(120), fileSizeBytes: z.number().int().nonnegative().optional() }).strict()).max(10).optional(),
}).strict());

const profileSocialLinkSchema = z.object({
  platform: z.string().trim().min(1).max(40),
  label: z.string().trim().min(1).max(100),
  url: webUrl,
  avatarUrl: webUrl.optional(),
}).strict();

const profileProjectStepSchema = z.object({
  title: optionalText(180),
  description: optionalText(1200),
  imageUrl: profileUrl,
  link: profileUrl,
  children: profileShowcaseChildSchema.array().max(20).optional(),
}).strict();
const profileProjectSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: optionalText(2000),
  url: profileUrl,
  imageUrl: profileUrl,
  steps: z.array(profileProjectStepSchema).max(20).default([]),
}).strict();

const profileProductSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: optionalText(1200),
  imageUrl: profileUrl,
  price: z.number().finite().nonnegative().optional(),
  currency: z.string().trim().max(12).optional(),
  availability: z.enum(["AVAILABLE", "OUT_OF_STOCK", "PREORDER", "BY_REQUEST"]).default("AVAILABLE"),
  variants: z.array(profileShowcaseChildSchema).max(30).optional(),
}).strict();

const profileServiceSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: optionalText(1200),
  imageUrl: profileUrl,
  price: z.number().finite().nonnegative().optional(),
  currency: z.string().trim().max(12).optional(),
  duration: optionalText(80),
  children: z.array(profileShowcaseChildSchema).max(30).optional(),
}).strict();

const profileCredentialSchema = z.object({
  title: z.string().trim().min(1).max(180),
  issuer: optionalText(160),
  year: z.string().trim().max(20).optional(),
  fileUrl: webUrl,
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.enum(["application/pdf", "image/png", "image/jpeg", "image/webp"]).default("application/pdf"),
  allowVisitorDownload: z.boolean().default(false),
}).strict();

const profileReviewSchema = z.object({
  name: z.string().trim().min(1).max(120),
  role: optionalText(160),
  rating: z.number().int().min(1).max(5),
  quote: z.string().trim().min(1).max(1200),
}).strict();

const profileCustomFieldSchema = z.object({
  id: z.string().trim().min(1).max(60).regex(/^[A-Za-z0-9_-]+$/),
  label: z.string().trim().min(1).max(120),
  type: profileFieldTypeSchema,
  value: z.string().trim().max(2000),
}).strict();

const profileAnnouncementSchema = z.object({
  text: z.string().trim().max(500).optional(),
  badge: optionalText(40),
  link: profileUrl,
  type: z.enum(["text", "image", "video"]).optional(),
  mediaUrl: profileUrl,
}).strict().superRefine((announcement, context) => {
  const type = announcement.type ?? (announcement.mediaUrl ? "image" : "text");
  if (type === "text" && !announcement.text?.trim()) {
    context.addIssue({ code: "custom", path: ["text"], message: "Text announcements must include text." });
  }
  if ((type === "image" || type === "video") && !announcement.mediaUrl) {
    context.addIssue({ code: "custom", path: ["mediaUrl"], message: "Image and video announcements must include media." });
  }
});

export const sectorProfilePayloadSchema = z.object({
  profileVersion: z.literal(1).default(1),
  sector: sectorIdSchema,
  customSectorName: z.string().trim().max(120).optional(),
  entityType: z.enum(["INDIVIDUAL", "ORGANIZATION", "GROUP", "GOVERNANCE"]).default("ORGANIZATION"),
  firstName: optionalText(100),
  lastName: optionalText(100),
  role: optionalText(160),
  mandate: optionalText(1200),
  jurisdiction: optionalText(240),
  leadership: optionalText(1200),
  members: optionalText(1200),
  organization: optionalText(160),
  tagline: optionalText(240),
  highlights: z.array(z.string().trim().min(1).max(80)).max(12).default([]),
  bio: optionalText(5000),
  aboutImageUrl: profileUrl,
  spotlight: optionalText(500),
  announcements: z.array(profileAnnouncementSchema).max(30).optional(),
  spotlightType: z.enum(["banner", "image", "video"]).default("banner"),
  spotlightMediaUrl: profileUrl,
  phone: optionalText(60),
  email: z.string().trim().email().optional(),
  hours: optionalText(500),
  website: profileUrl,
  address: optionalText(400),
  mapUrl: profileUrl,
  socialLinks: z.array(profileSocialLinkSchema).max(20).default([]),
  projects: z.array(profileProjectSchema).max(30).default([]),
  showcaseMode: z.enum(["PRODUCT_CATALOG", "SERVICE_MENU", "PROJECT_PROCESS"]).default("PROJECT_PROCESS"),
  products: z.array(profileProductSchema).max(100).default([]),
  services: z.array(profileServiceSchema).max(100).default([]),
  credentials: z.array(profileCredentialSchema).max(30).default([]),
  reviews: z.array(profileReviewSchema).max(30).default([]),
  customFields: z.array(profileCustomFieldSchema).max(30).default([]),
  sectionVisibility: z.object({
    projects: z.boolean().default(true),
    credentials: z.boolean().default(true),
    social: z.boolean().default(true),
    reviews: z.boolean().default(true),
    contact: z.boolean().default(true),
  }).default({ projects: true, credentials: true, social: true, reviews: true, contact: true }),
  qrPageBackground: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#FFFFFF"),
  qrEyeColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).refine(isQrForegroundContrastSafe, "QR eye and frame color must have at least 4.5:1 contrast against white.").default("#0F172A"),
  qrFrame: z.enum(["square", "rounded", "badge", "none", "circle", "brand"]).default("rounded"),
  qrDots: z.enum(["square", "round", "circle", "diamond", "heart", "line"]).default("square"),
  qrLogoPlacement: z.enum(["none", "center", "above"]).default("center"),
  localizedContent: localizedContentSchema,
  branding: brandIdentitySchema.optional(),
}).strict().superRefine((profile, context) => {
  if (profile.entityType === "INDIVIDUAL" && (!profile.firstName || !profile.lastName || !profile.role)) context.addIssue({ code: "custom", path: ["firstName"], message: "Add the person’s name and profession." });
  if (profile.entityType !== "INDIVIDUAL" && !profile.organization) context.addIssue({ code: "custom", path: ["organization"], message: "Add the organization or group name." });
  if (profile.entityType === "GOVERNANCE" && !profile.mandate) context.addIssue({ code: "custom", path: ["mandate"], message: "Add the public mandate." });
  if (profile.sector === "OTHER" && !profile.customSectorName?.trim()) {
    context.addIssue({ code: "custom", path: ["customSectorName"], message: "A custom sector name is required." });
  }
});

export const landingPagePayloadSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    description: optionalText(5000),
    summary: optionalText(1000),
    body: optionalText(10000),
    imageUrl: webUrl.optional(),
    buttonLabel: z.string().trim().min(1).max(60).optional(),
    buttonUrl: webUrl.optional(),
    localizedContent: localizedContentSchema,
    branding: brandIdentitySchema.optional(),
  })
  .strict();

export const urlPayloadSchema = z.object({
  url: webUrl,
  quickLink: z.literal(true).optional(),
  qrPageBackground: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  qrEyeColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).refine(isQrForegroundContrastSafe, "QR eye color must have at least 4.5:1 contrast against white.").optional(),
  qrFrame: z.enum(["square", "rounded", "badge", "none", "circle", "brand"]).optional(),
  qrDots: z.enum(["square", "round", "circle", "diamond", "heart", "line"]).optional(),
  qrLogoPlacement: z.enum(["none", "center", "above"]).optional(),
  description: optionalText(5000),
  localizedContent: localizedContentSchema,
  branding: brandIdentitySchema.optional(),
}).strict();

const socialLinkSchema = z
  .object({
    platform: z.string().trim().min(1).max(40),
    label: z.string().trim().min(1).max(80),
    url: webUrl,
  })
  .strict();

const profileTextMapSchema = z.record(z.string().trim().min(1).max(40), optionalText(1000));
const profileBooleanMapSchema = z.record(z.string().trim().min(1).max(40), z.boolean());
const socialLinkListSchema = z.array(socialLinkSchema).max(20);
const messagingLinkCollectionSchema = z.union([
  socialLinkListSchema,
  z.array(z.string().trim().min(1).max(1000)).max(20),
  profileTextMapSchema,
]);

function relativeLuminance(hex: string): number {
  const channels = hex.slice(1).match(/.{2}/g)?.map((part) => parseInt(part, 16) / 255) ?? [0, 0, 0];
  const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0);
}

function readableContrast(foreground: string, background: string): boolean {
  const [light, dark] = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05) >= 4.5;
}

const vCardColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/);
const tenantImageUrl = z.string().trim().min(1).max(2048).refine((value) => {
  if (!value.startsWith("/manus-storage/")) return false;
  const key = value.slice("/manus-storage/".length);
  return Boolean(key) && /^[A-Za-z0-9._/-]+$/.test(key) && !key.includes("..") && !key.includes("//") && !key.endsWith("/");
}, "Image URL must be HTTP(S) or a safe /manus-storage path.");
const vCardImageUrl = z.union([webUrl, tenantImageUrl]);
const vCardBrandIdentitySchema = brandIdentitySchema.extend({ qrForeground: vCardColor.optional() });
const vCardPortfolioItemSchema = z.object({
  imageUrl: vCardImageUrl,
  caption: z.string().trim().min(1).max(240),
}).strict();
const vCardVerificationImageSchema = z.object({
  imageUrl: vCardImageUrl,
  caption: z.string().trim().max(240).optional(),
}).strict();

export const vCardPayloadSchema = z
  .object({
    fullName: optionalText(160),
    firstName: optionalText(80),
    lastName: optionalText(80),
    organization: optionalText(160),
    jobTitle: optionalText(120),
    shortBio: optionalText(1500),
    workingHours: optionalText(300),
    email: z.string().trim().email().optional(),
    phone: optionalText(40),
    website: webUrl.optional(),
    address: optionalText(300),
    location: optionalText(300),
    locationMapUrl: webUrl.optional(),
    bannerImageUrl: vCardImageUrl.optional(),
    verificationImageUrl: vCardImageUrl.optional(),
    verificationImages: z.array(vCardVerificationImageSchema).max(15).default([]),
    portfolioItems: z.array(vCardPortfolioItemSchema).max(15).default([]),
    description: optionalText(5000),
    socialLinks: z.array(socialLinkSchema).max(20).default([]),
    pageBackground: vCardColor.optional(),
    cardBackground: vCardColor.optional(),
    surfaceBackground: vCardColor.optional(),
    textColor: vCardColor.optional(),
    mutedTextColor: vCardColor.optional(),
    profileImagePlacement: z.enum(["center", "top", "left", "right", "bannerOverlap"]).optional(),
    profileImageShape: z.enum(["circle", "squircle", "arch", "roundedSquare", "hexagon", "octagon", "pill", "diamond", "doubleCircle", "square", "rounded", "heart", "flower", "badge"]).optional(),
    qrPageBackground: vCardColor.optional(),
    qrEyeColor: vCardColor.optional(),
    qrFrame: z.enum(["square", "rounded", "badge", "none", "circle", "brand"]).optional(),
    qrDots: z.enum(["square", "round", "circle", "diamond", "heart", "line"]).optional(),
    qrLogoPlacement: z.enum(["none", "center", "above"]).optional(),
    localizedContent: localizedContentSchema,
    branding: vCardBrandIdentitySchema.optional(),
  })
  .strict()
  .superRefine((card, context) => {
    const cardBackground = card.cardBackground ?? "#FFFFFF";
    const surfaceBackground = card.surfaceBackground ?? "#F8FAFC";
    const textColor = card.textColor ?? "#0F172A";
    const mutedTextColor = card.mutedTextColor ?? "#475569";
    if (!readableContrast(textColor, cardBackground) || !readableContrast(textColor, surfaceBackground)) {
      context.addIssue({ code: "custom", path: ["textColor"], message: "Text color must have at least 4.5:1 contrast against the card and surface backgrounds." });
    }
    if (!readableContrast(mutedTextColor, cardBackground) || !readableContrast(mutedTextColor, surfaceBackground)) {
      context.addIssue({ code: "custom", path: ["mutedTextColor"], message: "Muted text color must have at least 4.5:1 contrast against the card and surface backgrounds." });
    }
    const qrBackground = card.qrPageBackground ?? "#FFFFFF";
    const qrForeground = card.branding?.qrForeground ?? "#0F172A";
    const qrEyes = card.qrEyeColor ?? "#0F172A";
    if (!readableContrast(qrForeground, qrBackground)) {
      context.addIssue({ code: "custom", path: ["branding", "qrForeground"], message: "QR module color must have at least 4.5:1 contrast against the QR background." });
    }
    if (!readableContrast(qrEyes, qrBackground)) {
      context.addIssue({ code: "custom", path: ["qrEyeColor"], message: "QR eye color must have at least 4.5:1 contrast against the QR background." });
    }
  });

const serviceItemMetadataShape = {
  type: optionalText(80),
  serviceGroup: optionalText(100),
  serviceType: optionalText(80),
  serviceCategory: optionalText(100),
  filterGroup: optionalText(100),
  filterGroups: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  serviceFilters: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
  pricingMode: optionalText(40),
  priceMode: optionalText(40),
  priceType: optionalText(40),
  priceLabel: optionalText(120),
  priceNote: optionalText(400),
  pricingNote: optionalText(400),
  quoteNote: optionalText(400),
  quoteOnly: z.boolean().optional(),
  quoteRequired: z.boolean().optional(),
  priceOnRequest: z.boolean().optional(),
  priceFrom: z.number().finite().nonnegative().optional(),
  priceTo: z.number().finite().nonnegative().optional(),
  duration: optionalText(80),
  durationMinutes: z.union([z.number().finite().nonnegative(), optionalText(80)]).optional(),
  vehicle: optionalText(120),
  vehicleType: optionalText(120),
  vehicleTypes: z.array(z.string().trim().min(1).max(120)).max(20).optional(),
  warranty: optionalText(160),
  warrantyNote: optionalText(400),
};

const dynamicAttributesSchema = z.object({
  filters: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
  variants: z.record(z.string().trim().min(1).max(80), z.array(z.string().trim().min(1).max(120)).max(50)).optional(),
  slots: z.record(z.string().trim().min(1).max(80), z.array(z.string().trim().min(1).max(120)).max(50)).optional(),
  checklists: z.record(z.string().trim().min(1).max(80), z.boolean()).optional(),
  depositIntent: z.boolean().optional(),
  ...serviceItemMetadataShape,
}).strict();

const menuItemSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    description: optionalText(600),
    priceETB: z.number().finite().min(0),
    currency: z.string().trim().min(3).max(3).optional(),
    imageUrl: z.union([webUrl, tenantImageUrl]).optional(),
    imageUrls: z.array(z.union([webUrl, tenantImageUrl])).max(3).optional(),
    isAvailable: z.boolean().default(true),
    dietaryTags: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
    modifiers: z.array(z.object({ group: z.string().trim().min(1).max(80), options: z.array(z.string().trim().min(1).max(80)).max(20), required: z.boolean().optional() }).strict()).max(20).optional(),
    originTags: z.array(z.string().trim().min(1).max(60)).max(12).optional(),
    moodTags: z.array(z.string().trim().min(1).max(60)).max(12).optional(),
    dynamicAttributes: dynamicAttributesSchema.optional(),
    group: optionalText(100),
    filters: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
    ...serviceItemMetadataShape,
  })
  .strict();

const menuCategorySchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    description: optionalText(300),
    items: z.array(menuItemSchema).min(1).max(250),
    type: optionalText(80),
    serviceGroup: optionalText(100),
    group: optionalText(100),
    serviceType: optionalText(80),
    filterGroup: optionalText(100),
    filters: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
    serviceFilters: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
  })
  .strict();

const restaurantPaymentMethodSchema = z.object({
  id: z.string().trim().min(1).max(60),
  name: z.string().trim().min(1).max(100),
  enabled: z.boolean(),
  link: webUrl.optional(),
  note: optionalText(300),
}).strict();

const restaurantExperienceSchema = z.object({
  tagline: optionalText(180),
  heroImageUrl: z.union([webUrl, tenantImageUrl]).optional(),
  cuisineTags: z.array(z.string().trim().min(1).max(40)).max(20),
  styleTags: z.array(z.string().trim().min(1).max(40)).max(20),
  serviceMode: z.enum(["SIGNATURE", "BISTRO", "COUNTER"]),
  hours: optionalText(500),
  isOpen: z.boolean(),
  dressCodeNote: optionalText(300),
  tableCount: z.number().int().min(0).max(10000).optional(),
  address: optionalText(500),
  contact: z.object({
    phone: optionalText(80),
    email: z.string().trim().email().max(254).optional(),
    socialLinks: z.array(socialLinkSchema).max(20),
    // Ready social/messaging handles keyed by preset (raw handle or full URL as entered).
    socialProfiles: z.object({
      telegram: optionalText(300),
      whatsapp: optionalText(300),
      linkedin: optionalText(300),
      x: optionalText(300),
      instagram: optionalText(300),
      youtube: optionalText(300),
      tiktok: optionalText(300),
      meeting: optionalText(500),
    }).strict().optional(),
    socialMainPage: z.object({
      telegram: z.boolean().optional(),
      whatsapp: z.boolean().optional(),
      linkedin: z.boolean().optional(),
      x: z.boolean().optional(),
      instagram: z.boolean().optional(),
      youtube: z.boolean().optional(),
      tiktok: z.boolean().optional(),
      meeting: z.boolean().optional(),
    }).strict().optional(),
    customSocialLinks: z.array(socialLinkSchema).max(20).optional(),
  }).strict().optional(),
  brandPresetId: optionalText(60),
  brandPrimaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  brandAccentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  brandSurfaceColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  brandTextColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  promoBanners: z.array(z.object({
    title: optionalText(120),
    text: optionalText(400),
    imageUrl: z.union([webUrl, tenantImageUrl]).optional(),
    link: webUrl.optional(),
  }).strict().superRefine((banner, context) => {
    if (!banner.title?.trim() && !banner.text?.trim() && !banner.imageUrl?.trim()) context.addIssue({ code: "custom", message: "Promo slides need a title, text, or image." });
  })).max(10).optional(),
  categoryOrder: z.array(z.string().trim().min(1).max(100)).max(100),
  reservations: z.object({ enabled: z.boolean(), url: webUrl.optional(), phone: optionalText(80), note: optionalText(500) }).strict(),
  tableOrdering: z.object({ enabled: z.boolean(), from: z.number().int().min(0).max(10000).optional(), to: z.number().int().min(0).max(10000).optional() }).strict().superRefine((range, context) => {
    if (range.from !== undefined && range.to !== undefined && range.to < range.from) context.addIssue({ code: "custom", path: ["to"], message: "Table range end must be greater than or equal to its start." });
  }),
  paymentRegion: z.enum(["GLOBAL", "ETHIOPIA", "CUSTOM"]),
  paymentMethods: z.array(restaurantPaymentMethodSchema).max(40),
  notifications: z.object({ telegram: z.boolean(), dashboardSound: z.boolean(), sms: z.boolean() }).strict(),
  centerLogo: z.boolean(),
  badgeTemplate: z.string().trim().min(1).max(60),
}).strict();

const cafeExperienceSchema = z.object({
  tagline: optionalText(180),
  heroImageUrl: z.union([webUrl, tenantImageUrl]).optional(),
  vibeTags: z.array(z.string().trim().min(1).max(60)).max(20),
  hours: optionalText(500),
  isOpen: z.boolean(),
  tableCount: z.number().int().min(0).max(10000).optional(),
  address: optionalText(500),
  contact: z.object({
    phone: optionalText(80),
    email: z.string().trim().email().max(254).optional(),
    socialLinks: socialLinkListSchema.optional(),
    socialProfiles: z.object({ telegram: optionalText(300), whatsapp: optionalText(300), linkedin: optionalText(300), x: optionalText(300), instagram: optionalText(300), youtube: optionalText(300), tiktok: optionalText(300), meeting: optionalText(500) }).strict().optional(),
    socialMainPage: profileBooleanMapSchema.optional(),
    customSocialLinks: socialLinkListSchema.optional(),
    messagingLinks: messagingLinkCollectionSchema.optional(),
    messagingProfiles: profileTextMapSchema.optional(),
    messagingMainPage: profileBooleanMapSchema.optional(),
    customMessagingLinks: socialLinkListSchema.optional(),
  }).strict().optional(),
  wifi: z.object({ enabled: z.boolean(), ssid: optionalText(120), password: optionalText(160) }).strict(),
  countryRegion: optionalText(80),
  currency: z.string().trim().regex(/^[A-Z]{3}$/).optional(),
  moodFilter: optionalText(80),
  moodFilters: z.array(z.enum(["High Energy", "Cozy", "Iced", "Low Caffeine"])).max(4).optional(),
  categoryOrder: z.array(z.string().trim().min(1).max(100)).max(100),
  sortMode: z.enum(["featured", "popular", "price-low", "price-high"]),
  tableOrdering: z.object({ enabled: z.boolean(), from: z.number().int().min(0).max(10000).optional(), to: z.number().int().min(0).max(10000).optional() }).strict(),
  service: z.object({ pickup: z.boolean(), takeaway: z.boolean(), callBarista: z.boolean() }).strict(),
  sharedTableEnabled: z.boolean().optional(),
  barista: z.object({ enabled: z.boolean(), status: optionalText(120), note: optionalText(400) }).strict().optional(),
  paymentRegion: z.enum(["GLOBAL", "ETHIOPIA", "CUSTOM"]),
  paymentMethods: z.array(restaurantPaymentMethodSchema).max(40),
  notifications: z.object({ telegram: z.boolean(), dashboardSound: z.boolean(), sms: z.boolean() }).strict(),
  brandPrimaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  brandAccentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  brandSurfaceColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  brandTextColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  promoBanners: z.array(z.object({ title: optionalText(120), text: optionalText(400), imageUrl: z.union([webUrl, tenantImageUrl]).optional(), link: webUrl.optional() }).strict()).max(10).optional(),
  centerLogo: z.boolean(),
  badgeTemplate: z.string().trim().min(1).max(60),
  communityCards: z.array(z.object({ title: optionalText(120), text: optionalText(400), link: webUrl.optional() }).strict()).max(10).optional(),
  dynamicAttributes: dynamicAttributesSchema.optional(),
  socialLinks: socialLinkListSchema.optional(),
  socialProfiles: profileTextMapSchema.optional(),
  socialMainPage: profileBooleanMapSchema.optional(),
  customSocialLinks: socialLinkListSchema.optional(),
  messagingLinks: messagingLinkCollectionSchema.optional(),
  messagingProfiles: profileTextMapSchema.optional(),
  messagingMainPage: profileBooleanMapSchema.optional(),
  customMessagingLinks: socialLinkListSchema.optional(),
  ...serviceItemMetadataShape,
}).strict();

const bakeryExperienceSchema = cafeExperienceSchema.extend({
  freshBatchNote: optionalText(300),
  preorder: z.object({ enabled: z.boolean(), leadHours: optionalText(40), phone: optionalText(80) }).strict().optional(),
  customCake: z.object({ enabled: z.boolean(), note: optionalText(400) }).strict().optional(),
  delivery: z.object({ enabled: z.boolean(), note: optionalText(400) }).strict().optional(),
}).strict();

const fastFoodExperienceSchema = cafeExperienceSchema.extend({
  pickupWindowNote: optionalText(300),
  delivery: z.object({ enabled: z.boolean(), areaNote: optionalText(400) }).strict().optional(),
  combos: z.object({ enabled: z.boolean(), note: optionalText(400) }).strict().optional(),
  driveThruEnabled: z.boolean().optional(),
}).strict();

const juiceExperienceSchema = cafeExperienceSchema.extend({
  freshSqueezeNote: optionalText(300),
  subscription: z.object({ enabled: z.boolean(), note: optionalText(400) }).strict().optional(),
  detox: z.object({ enabled: z.boolean(), note: optionalText(400) }).strict().optional(),
  delivery: z.object({ enabled: z.boolean(), note: optionalText(400) }).strict().optional(),
}).strict();

const loungeExperienceSchema = cafeExperienceSchema.extend({
  happyHour: z.object({ enabled: z.boolean(), note: optionalText(400) }).strict().optional(),
  liveMusicNote: optionalText(300),
  bottleService: z.object({ enabled: z.boolean(), note: optionalText(400) }).strict().optional(),
  ageNote: optionalText(200),
}).strict();

const cateringExperienceSchema = cafeExperienceSchema.extend({
  bookingNote: optionalText(400),
  bookingPhone: optionalText(80),
  minGuests: optionalText(40),
  maxGuests: optionalText(40),
  tasting: z.object({ enabled: z.boolean(), note: optionalText(400) }).strict().optional(),
  rental: z.object({ enabled: z.boolean(), note: optionalText(400) }).strict().optional(),
  serviceAreaNote: optionalText(300),
}).strict();

/* Remaining sectors: each extends the cafe experience (shared shell fields) with
   sector-specific extras only. Schemas stay distinct per sector. */
const beautySalonSpaExperienceSchema = cafeExperienceSchema.extend({
  appointmentNote: optionalText(400),
  walkInEnabled: z.boolean().optional(),
  specialistNote: optionalText(400),
}).strict();
const barbershopGroomingExperienceSchema = cafeExperienceSchema.extend({
  bookingNote: optionalText(400),
  walkInEnabled: z.boolean().optional(),
  barberNote: optionalText(400),
}).strict();
const gymFitnessCenterExperienceSchema = cafeExperienceSchema.extend({
  trialNote: optionalText(400),
  membershipNote: optionalText(400),
  trainerNote: optionalText(400),
}).strict();
const yogaPilatesStudioExperienceSchema = cafeExperienceSchema.extend({
  classScheduleNote: optionalText(400),
  trialClassEnabled: z.boolean().optional(),
  matRentalNote: optionalText(400),
}).strict();
const dentalClinicCareExperienceSchema = cafeExperienceSchema.extend({
  appointmentNote: optionalText(400),
  emergencyNote: optionalText(400),
  insuranceNote: optionalText(400),
}).strict();
const medicalClinicSpecialistExperienceSchema = cafeExperienceSchema.extend({
  appointmentNote: optionalText(400),
  emergencyNote: optionalText(400),
  insuranceNote: optionalText(400),
}).strict();
const pharmacyMedicalSuppliesExperienceSchema = cafeExperienceSchema.extend({
  prescriptionNote: optionalText(400),
  deliveryEnabled: z.boolean().optional(),
  deliveryNote: optionalText(400),
}).strict();
const opticalEyewearShopExperienceSchema = cafeExperienceSchema.extend({
  eyeExamNote: optionalText(400),
  appointmentNote: optionalText(400),
  repairNote: optionalText(400),
}).strict();
const boutiqueClothingStoreExperienceSchema = cafeExperienceSchema.extend({
  newArrivalNote: optionalText(400),
  stylingNote: optionalText(400),
  tailoringNote: optionalText(400),
}).strict();
const footwearAccessoriesExperienceSchema = cafeExperienceSchema.extend({
  sizeNote: optionalText(400),
  repairNote: optionalText(400),
  deliveryNote: optionalText(400),
}).strict();
const electronicsMobileShopExperienceSchema = cafeExperienceSchema.extend({
  warrantyNote: optionalText(400),
  tradeInNote: optionalText(400),
  repairNote: optionalText(400),
}).strict();
const supermarketGroceryExperienceSchema = cafeExperienceSchema.extend({
  deliveryEnabled: z.boolean().optional(),
  dealsNote: optionalText(400),
  bulkNote: optionalText(400),
}).strict();
const cosmeticsPerfumeSkincareExperienceSchema = cafeExperienceSchema.extend({
  skinConsultNote: optionalText(400),
  giftWrapNote: optionalText(400),
  sampleNote: optionalText(400),
}).strict();
const furnitureHomeDecorExperienceSchema = cafeExperienceSchema.extend({
  deliveryEnabled: z.boolean().optional(),
  customOrderNote: optionalText(400),
  showroomNote: optionalText(400),
}).strict();
const hardwareConstructionExperienceSchema = cafeExperienceSchema.extend({
  bulkPricingNote: optionalText(400),
  deliveryNote: optionalText(400),
  expertAdviceNote: optionalText(400),
}).strict();
const bookstoreStationeryGiftsExperienceSchema = cafeExperienceSchema.extend({
  giftWrapNote: optionalText(400),
  orderNote: optionalText(400),
  readingClubNote: optionalText(400),
}).strict();
const jewelryWatchShopExperienceSchema = cafeExperienceSchema.extend({
  repairNote: optionalText(400),
  customOrderNote: optionalText(400),
  appraisalNote: optionalText(400),
}).strict();
const hotelResortExperienceSchema = cafeExperienceSchema.extend({
  bookingNote: optionalText(400),
  amenitiesNote: optionalText(400),
  airportTransferEnabled: z.boolean().optional(),
  transferNote: optionalText(400),
}).strict();
const guesthouseBnbExperienceSchema = cafeExperienceSchema.extend({
  breakfastNote: optionalText(400),
  checkInNote: optionalText(400),
  tourNote: optionalText(400),
}).strict();
const tourTravelAgencyExperienceSchema = cafeExperienceSchema.extend({
  bookingNote: optionalText(400),
  itineraryNote: optionalText(400),
  groupNote: optionalText(400),
}).strict();
const carRentalShuttleExperienceSchema = cafeExperienceSchema.extend({
  pickupNote: optionalText(400),
  driverNote: optionalText(400),
  monthlyNote: optionalText(400),
}).strict();
const autoServiceGarageExperienceSchema = cafeExperienceSchema.extend({
  bookingNote: optionalText(400),
  partsNote: optionalText(400),
  estimateNote: optionalText(400),
}).strict();
const carWashDetailingExperienceSchema = cafeExperienceSchema.extend({
  packageNote: optionalText(400),
  bookingNote: optionalText(400),
  membershipNote: optionalText(400),
}).strict();
const phoneLaptopRepairExperienceSchema = cafeExperienceSchema.extend({
  diagnosticNote: optionalText(400),
  repairTimeNote: optionalText(400),
  dataNote: optionalText(400),
}).strict();
const homeMaintenanceExperienceSchema = cafeExperienceSchema.extend({
  calloutNote: optionalText(400),
  emergencyEnabled: z.boolean().optional(),
  quoteNote: optionalText(400),
}).strict();
const cleaningHousekeepingExperienceSchema = cafeExperienceSchema.extend({
  bookingNote: optionalText(400),
  suppliesNote: optionalText(400),
  regularPlanNote: optionalText(400),
}).strict();
const printingDesignCopyExperienceSchema = cafeExperienceSchema.extend({
  turnaroundNote: optionalText(400),
  designNote: optionalText(400),
  bulkNote: optionalText(400),
}).strict();
const eventPlannerDecorationExperienceSchema = cafeExperienceSchema.extend({
  bookingNote: optionalText(400),
  rentalNote: optionalText(400),
  consultationNote: optionalText(400),
}).strict();
const photographyVideographyExperienceSchema = cafeExperienceSchema.extend({
  bookingNote: optionalText(400),
  packageNote: optionalText(400),
  deliveryNote: optionalText(400),
}).strict();
const trainingAcademyTutoringExperienceSchema = cafeExperienceSchema.extend({
  enrollmentNote: optionalText(400),
  scheduleNote: optionalText(400),
  trialNote: optionalText(400),
}).strict();
const laundryDryCleaningExperienceSchema = cafeExperienceSchema.extend({
  turnaroundNote: optionalText(400),
  pickupEnabled: z.boolean().optional(),
  pricingNote: optionalText(400),
}).strict();
const petCareVeterinaryExperienceSchema = cafeExperienceSchema.extend({
  appointmentNote: optionalText(400),
  vaccinationNote: optionalText(400),
  groomingNote: optionalText(400),
}).strict();
const customBusinessOtherExperienceSchema = cafeExperienceSchema.extend({
  offerNote: optionalText(400),
  bookingNote: optionalText(400),
  serviceAreaNote: optionalText(400),
}).strict();
const telebirrCheckoutSchema = z
  .object({
    merchantName: z.string().trim().min(1).max(120),
    merchantCode: optionalText(80),
    checkoutUrl: webUrl.optional(),
    metadata: z.record(z.string(), z.string().max(500)).optional(),
  })
  .strict();

export const menuPayloadSchema = z
  .object({
    displayName: z.string().trim().min(1).max(160),
    description: optionalText(5000),
    sectorId: z.enum(businessSectorIds).optional(),
    type: optionalText(80),
    serviceGroup: optionalText(100),
    serviceType: optionalText(80),
    filters: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
    serviceFilters: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
    filterGroups: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
    categories: z.array(menuCategorySchema).min(1).max(100),
    telebirrCheckout: telebirrCheckoutSchema.optional(),
    restaurantExperience: restaurantExperienceSchema.optional(),
    cafeExperience: cafeExperienceSchema.optional(),
    bakeryExperience: bakeryExperienceSchema.optional(),
    fastFoodExperience: fastFoodExperienceSchema.optional(),
    juiceExperience: juiceExperienceSchema.optional(),
    loungeExperience: loungeExperienceSchema.optional(),
    cateringExperience: cateringExperienceSchema.optional(),
    beautySalonSpaExperience: beautySalonSpaExperienceSchema.optional(),
    barbershopGroomingExperience: barbershopGroomingExperienceSchema.optional(),
    gymFitnessCenterExperience: gymFitnessCenterExperienceSchema.optional(),
    yogaPilatesStudioExperience: yogaPilatesStudioExperienceSchema.optional(),
    dentalClinicCareExperience: dentalClinicCareExperienceSchema.optional(),
    medicalClinicSpecialistExperience: medicalClinicSpecialistExperienceSchema.optional(),
    pharmacyMedicalSuppliesExperience: pharmacyMedicalSuppliesExperienceSchema.optional(),
    opticalEyewearShopExperience: opticalEyewearShopExperienceSchema.optional(),
    boutiqueClothingStoreExperience: boutiqueClothingStoreExperienceSchema.optional(),
    footwearAccessoriesExperience: footwearAccessoriesExperienceSchema.optional(),
    electronicsMobileShopExperience: electronicsMobileShopExperienceSchema.optional(),
    supermarketGroceryExperience: supermarketGroceryExperienceSchema.optional(),
    cosmeticsPerfumeSkincareExperience: cosmeticsPerfumeSkincareExperienceSchema.optional(),
    furnitureHomeDecorExperience: furnitureHomeDecorExperienceSchema.optional(),
    hardwareConstructionExperience: hardwareConstructionExperienceSchema.optional(),
    bookstoreStationeryGiftsExperience: bookstoreStationeryGiftsExperienceSchema.optional(),
    jewelryWatchShopExperience: jewelryWatchShopExperienceSchema.optional(),
    hotelResortExperience: hotelResortExperienceSchema.optional(),
    guesthouseBnbExperience: guesthouseBnbExperienceSchema.optional(),
    tourTravelAgencyExperience: tourTravelAgencyExperienceSchema.optional(),
    carRentalShuttleExperience: carRentalShuttleExperienceSchema.optional(),
    autoServiceGarageExperience: autoServiceGarageExperienceSchema.optional(),
    carWashDetailingExperience: carWashDetailingExperienceSchema.optional(),
    phoneLaptopRepairExperience: phoneLaptopRepairExperienceSchema.optional(),
    homeMaintenanceExperience: homeMaintenanceExperienceSchema.optional(),
    cleaningHousekeepingExperience: cleaningHousekeepingExperienceSchema.optional(),
    printingDesignCopyExperience: printingDesignCopyExperienceSchema.optional(),
    eventPlannerDecorationExperience: eventPlannerDecorationExperienceSchema.optional(),
    photographyVideographyExperience: photographyVideographyExperienceSchema.optional(),
    trainingAcademyTutoringExperience: trainingAcademyTutoringExperienceSchema.optional(),
    laundryDryCleaningExperience: laundryDryCleaningExperienceSchema.optional(),
    petCareVeterinaryExperience: petCareVeterinaryExperienceSchema.optional(),
    customBusinessOtherExperience: customBusinessOtherExperienceSchema.optional(),
    qrPageBackground: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
    qrEyeColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).refine(isQrForegroundContrastSafe, "QR eye color must have at least 4.5:1 contrast against white.").optional(),
    qrFrame: z.enum(["square", "rounded", "badge", "none", "circle", "brand"]).optional(),
    qrDots: z.enum(["square", "round", "circle", "diamond", "heart", "line"]).optional(),
    qrLogoPlacement: z.enum(["none", "center", "above"]).optional(),
    localizedContent: localizedContentSchema,
    branding: brandIdentitySchema.optional(),
  })
  .strict();

const mediaItemSchema = z
  .object({
    kind: z.enum(["IMAGE", "VIDEO", "AUDIO", "DOCUMENT"]),
    url: webUrl,
    title: optionalText(160),
    caption: optionalText(1000),
    assetId: optionalText(160),
  })
  .strict();

const audioLocaleLinkShape = {
  en: webUrl.optional(),
  fr: webUrl.optional(),
  es: webUrl.optional(),
  ar: webUrl.optional(),
  "zh-CN": webUrl.optional(),
  sw: webUrl.optional(),
  am: webUrl.optional(),
  ha: webUrl.optional(),
  yo: webUrl.optional(),
  om: webUrl.optional(),
  ti: webUrl.optional(),
  so: webUrl.optional(),
  sid: webUrl.optional(),
  // Legacy property names stay accepted so records created before localization still resolve.
  amharic: webUrl.optional(),
  afaanOromoo: webUrl.optional(),
  english: webUrl.optional(),
  tigrigna: webUrl.optional(),
};

const transcriptLocaleShape = {
  en: z.string().trim().max(20000).optional(),
  fr: z.string().trim().max(20000).optional(),
  es: z.string().trim().max(20000).optional(),
  ar: z.string().trim().max(20000).optional(),
  "zh-CN": z.string().trim().max(20000).optional(),
  sw: z.string().trim().max(20000).optional(),
  am: z.string().trim().max(20000).optional(),
  ha: z.string().trim().max(20000).optional(),
  yo: z.string().trim().max(20000).optional(),
  om: z.string().trim().max(20000).optional(),
  ti: z.string().trim().max(20000).optional(),
  so: z.string().trim().max(20000).optional(),
  sid: z.string().trim().max(20000).optional(),
  amharic: z.string().trim().max(20000).optional(),
  afaanOromoo: z.string().trim().max(20000).optional(),
  english: z.string().trim().max(20000).optional(),
  tigrigna: z.string().trim().max(20000).optional(),
};

function normalizeLegacyLocaleFields<T extends object>(
  source: T,
  legacy: Partial<Record<LocaleCode, keyof T>>,
): Partial<Record<LocaleCode, string>> {
  const fields = source as Record<string, string | undefined>;
  const normalized: Partial<Record<LocaleCode, string>> = {};
  for (const locale of uniqueLocaleCodes) {
    const current = fields[locale];
    const oldKey = legacy[locale];
    const legacyValue = oldKey ? fields[String(oldKey)] : undefined;
    const value = typeof current === "string" && current ? current : legacyValue;
    if (typeof value === "string" && value) normalized[locale] = value;
  }
  return normalized;
}

const legacyAudioFieldNames: Partial<Record<LocaleCode, "amharic" | "afaanOromoo" | "english" | "tigrigna">> = {
  am: "amharic",
  om: "afaanOromoo",
  en: "english",
  ti: "tigrigna",
};

const rawAudioLinksSchema = z.object(audioLocaleLinkShape).strict().refine(
  (links) => Object.values(links).some(Boolean),
  { message: "At least one supported language audio link is required." },
);

const rawTranscriptsSchema = z.object(transcriptLocaleShape).strict();

export const tourismAudioPayloadSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    description: optionalText(5000),
    summary: optionalText(1500),
    audioLinks: rawAudioLinksSchema.transform((links) => normalizeLegacyLocaleFields(links, legacyAudioFieldNames)),
    transcripts: rawTranscriptsSchema
      .transform((transcripts) => normalizeLegacyLocaleFields(transcripts, legacyAudioFieldNames))
      .optional(),
    gps: z
      .object({
        latitude: z.number().finite().min(-90).max(90),
        longitude: z.number().finite().min(-180).max(180),
        altitudeMeters: z.number().finite().optional(),
      })
      .strict(),
    historicalMedia: z.array(mediaItemSchema).max(100).default([]),
    localizedContent: localizedContentSchema,
    branding: brandIdentitySchema.optional(),
  })
  .strict();

export const pdfPayloadSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    description: optionalText(5000),
    fileUrl: webUrl,
    fileName: z.string().trim().min(1).max(255),
    mimeType: z.literal("application/pdf").default("application/pdf"),
    fileSizeBytes: z.number().int().positive().optional(),
    assetId: optionalText(160),
    hostedAssetMetadata: z.record(z.string(), z.string().max(500)).optional(),
    localizedContent: localizedContentSchema,
    branding: brandIdentitySchema.optional(),
  })
  .strict();

export type DestinationPayload =
  | z.infer<typeof landingPagePayloadSchema>
  | z.infer<typeof urlPayloadSchema>
  | z.infer<typeof vCardPayloadSchema>
  | z.infer<typeof menuPayloadSchema>
  | z.infer<typeof tourismAudioPayloadSchema>
  | z.infer<typeof pdfPayloadSchema>
  | z.infer<typeof sectorProfilePayloadSchema>;

export function parseDestinationPayload(
  destinationType: z.infer<typeof destinationTypeSchema>,
  payload: unknown,
): DestinationPayload {
  switch (destinationType) {
    case "LANDING_PAGE":
      return landingPagePayloadSchema.parse(payload);
    case "URL":
      return urlPayloadSchema.parse(payload);
    case "VCARD":
      return vCardPayloadSchema.parse(payload);
    case "MENU":
      return menuPayloadSchema.parse(payload);
    case "TOURISM_AUDIO":
      return tourismAudioPayloadSchema.parse(payload);
    case "PDF":
      return pdfPayloadSchema.parse(payload);
    case "SECTOR_PROFILE":
      return sectorProfilePayloadSchema.parse(payload);
  }
}
