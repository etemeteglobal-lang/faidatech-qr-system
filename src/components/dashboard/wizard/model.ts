import { isScanSafeQrForeground } from "@/lib/qr/brand-presentation";
import { localeMetadata, uniqueLocaleCodes, type LocaleCode } from "@/i18n/registry";
import type { MessageKey } from "@/i18n/messages";
import type { LocalizedContent, LocalizedTextOverride } from "@/i18n/localized-content";
import { type ProfileFieldType, sectorOptions } from "@/lib/profile/sectors";
import { normalizeAnnouncements, type ProfileAnnouncement } from "@/lib/qr/announcements";
import { businessSectorIds, type BusinessSectorId } from "@/lib/qr/businessSectors";
import { emptyRestaurantSettings, type RestaurantSettings } from "@/components/dashboard/wizard/restaurant";
import { emptyCafeSettings, type CafeSettings } from "@/components/dashboard/wizard/cafe";
import { emptyBakerySettings, type BakerySettings } from "@/components/dashboard/wizard/bakery";
import { emptyFastFoodSettings, type FastFoodSettings } from "@/components/dashboard/wizard/fastfood";
import { emptyJuiceSettings, type JuiceSettings } from "@/components/dashboard/wizard/juice";
import { emptyLoungeSettings, type LoungeSettings } from "@/components/dashboard/wizard/lounge";
import { emptyCateringSettings, type CateringSettings } from "@/components/dashboard/wizard/catering";
import { emptySectorSettings, remainingSectorConfigs, type DynamicAttributes, type RemainingSectorId, type SectorSettings } from "@/components/dashboard/wizard/sectors";

export type WizardPurpose = "SECTOR_PROFILE" | "LANDING_PAGE" | "VCARD" | "MENU" | "TOURISM_AUDIO" | "PDF" | "LOCAL_PAYMENTS";
type MediaKind = "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT";
type KeyValue = { key: string; value: string };
const DEFAULT_ACCENT = "#10B981";
const DEFAULT_QR_FOREGROUND = "#0F172A";
export const vCardSocialPresets = ["telegram", "whatsapp", "linkedin", "x", "instagram", "youtube", "tiktok", "meeting"] as const;
export type VCardSocialPreset = (typeof vCardSocialPresets)[number];
export const vCardSocialLabels: Record<VCardSocialPreset, string> = {
  telegram: "Telegram",
  whatsapp: "WhatsApp",
  linkedin: "LinkedIn",
  x: "X / Twitter",
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  meeting: "Schedule / Meeting",
};

export function emptyVCardSocialProfiles(): Record<VCardSocialPreset, string> {
  return { telegram: "", whatsapp: "", linkedin: "", x: "", instagram: "", youtube: "", tiktok: "", meeting: "" };
}

function colorContrastRatio(foreground: string, background: string): number {
  const luminance = (hex: string) => {
    if (!/^#[\da-f]{6}$/i.test(hex)) return 0;
    const channels = hex.slice(1).match(/.{2}/g)?.map((part) => parseInt(part, 16) / 255) ?? [];
    const [red, green, blue] = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return 0.2126 * (red ?? 0) + 0.7152 * (green ?? 0) + 0.0722 * (blue ?? 0);
  };
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

export function vCardSocialPresetForPlatform(platform: string): VCardSocialPreset | null {
  const value = platform.toLowerCase().replace(/[^a-z]/g, "");
  if (value.includes("telegram")) return "telegram";
  if (value.includes("whatsapp")) return "whatsapp";
  if (value.includes("linkedin")) return "linkedin";
  if (value === "x" || value.includes("twitter")) return "x";
  if (value.includes("instagram")) return "instagram";
  if (value.includes("youtube")) return "youtube";
  if (value.includes("tiktok")) return "tiktok";
  if (value.includes("meeting") || value.includes("calendar") || value.includes("schedule")) return "meeting";
  return null;
}

function normalizeSocialHttpUrl(value: string): string {
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    url.protocol = "https:";
    return url.toString();
  } catch {
    return "";
  }
}

export function normalizeVCardSocialUrl(preset: VCardSocialPreset, input: string): string {
  const value = input.trim();
  if (!value) return "";
  if (preset === "whatsapp") {
    if (/^(?:https?:\/\/)?(?:www\.)?chat\.whatsapp\.com\//i.test(value)) return normalizeSocialHttpUrl(value);
    if (/^(?:https?:\/\/)?(?:www\.)?wa\.me\//i.test(value)) {
      const path = value.replace(/^https?:\/\//i, "").replace(/^(?:www\.)?wa\.me\//i, "").split(/[?#]/)[0] ?? "";
      const digits = path.replace(/\D/g, "");
      return digits ? `https://wa.me/${digits}` : "";
    }
    const digits = value.replace(/\D/g, "");
    return digits.length >= 5 ? `https://wa.me/${digits}` : "";
  }
  if (preset === "meeting") {
    const knownMeetingUrl = /^(?:www\.)?(?:calendly\.com|cal\.com|meet\.google\.com|zoom\.us|teams\.microsoft\.com)(?:\/|$)/i.test(value);
    const pastedUrl = /^(?:https?:\/\/|www\.)/i.test(value) || (value.includes("/") && /^[^/]+\.[^/]+\//.test(value));
    if (!knownMeetingUrl && !pastedUrl) {
      const handle = value.replace(/^@+/, "").replace(/^\/+|\/+$/g, "");
      return handle ? `https://calendly.com/${handle}` : "";
    }
    return normalizeSocialHttpUrl(value);
  }
  const host = value.split("/")[0] ?? "";
  const knownSocialHost = /(?:^|\.)(?:t\.me|telegram\.me|linkedin\.com|x\.com|twitter\.com|instagram\.com|youtube\.com|youtu\.be|tiktok\.com)$/i.test(host);
  const looksLikeUrl = /^(?:https?:\/\/|www\.)/i.test(value) || knownSocialHost || (value.includes("/") && /^[^/]+\.[^/]+\//.test(value));
  if (looksLikeUrl) return normalizeSocialHttpUrl(value);
  const handle = value.replace(/^@+/, "").replace(/^\/+|\/+$/g, "");
  if (!handle) return "";
  const paths: Record<Exclude<VCardSocialPreset, "meeting" | "whatsapp">, string> = {
    telegram: "https://t.me/",
    linkedin: "https://www.linkedin.com/in/",
    x: "https://x.com/",
    instagram: "https://www.instagram.com/",
    youtube: "https://www.youtube.com/@",
    tiktok: "https://www.tiktok.com/@",
  };
  return `${paths[preset]}${handle}`;
}

export function vCardSocialInputFromUrl(preset: VCardSocialPreset, value: string): string {
  if (preset === "meeting" || preset === "whatsapp") return value;
  try {
    const normalized = normalizeVCardSocialUrl(preset, value);
    if (!normalized) return value;
    const path = new URL(normalized).pathname.split("/").filter(Boolean);
    if (preset === "linkedin") return path[0] === "in" && path[1] ? path[1] : value;
    if (preset === "x") return path.length === 1 ? (path[0] ?? "").replace(/^@/, "") : value;
    if (preset === "telegram") return path.length === 1 ? path[0] ?? "" : value;
    if (preset === "instagram") return path.length === 1 && !["p", "reel", "stories"].includes(path[0] ?? "") ? path[0] ?? "" : value;
    if (preset === "youtube") return path[0]?.startsWith("@") ? path[0] : value;
    if (preset === "tiktok") return path[0]?.startsWith("@") ? path[0] : value;
    return value;
  } catch {
    return value;
  }
}
function defaultShowcaseMode(sector: string): WizardForm["profile"]["showcaseMode"] {
  if (["RETAIL_COMMERCE", "MANUFACTURING", "AGRICULTURE", "FOOD_BEVERAGE"].includes(sector)) return "PRODUCT_CATALOG";
  if (["CONSTRUCTION", "GOVERNMENT", "NONPROFIT", "MEDIA_CREATIVE", "ARTS_CULTURE", "SCIENCE_RESEARCH"].includes(sector)) return "PROJECT_PROCESS";
  return sector === "OTHER" ? "PROJECT_PROCESS" : "SERVICE_MENU";
}

export type WizardForm = {
  purpose: WizardPurpose | null;
  title: string;
  description: string;
  branding: { brandName: string; logoUrl: string; accentColor: string; qrForeground: string };
  landing: { summary: string; body: string; imageUrl: string; buttonLabel: string; buttonUrl: string };
  vcard: { fullName: string; firstName: string; lastName: string; phone: string; email: string; organization: string; jobTitle: string; shortBio: string; workingHours: string; website: string; address: string; location: string; locationMapUrl: string; bannerImageUrl: string; verificationImages: { imageUrl: string; caption: string }[]; portfolioItems: { imageUrl: string; caption: string }[]; socialProfiles: Record<VCardSocialPreset, string>; pageBackground: string; cardBackground: string; surfaceBackground: string; textColor: string; mutedTextColor: string; profileImagePlacement: "center" | "top" | "left" | "right" | "bannerOverlap"; profileImageShape: "circle" | "squircle" | "arch" | "roundedSquare" | "hexagon" | "octagon" | "pill" | "diamond" | "doubleCircle" | "square" | "rounded" | "heart" | "flower" | "badge" };
  socialLinks: { platform: string; label: string; url: string }[];
  menuSectorId: BusinessSectorId | "";
  menuItems: { name: string; category: string; categoryDescription: string; priceETB: string; currency: string; description: string; imageUrl: string; imageUrls: string[]; isAvailable: boolean; dietaryTags: string[]; modifiers?: { group: string; options: string[]; required?: boolean }[]; originTags?: string[]; moodTags?: string[]; dynamicAttributes?: DynamicAttributes }[];
  restaurant: RestaurantSettings;
  cafe: CafeSettings;
  bakery: BakerySettings;
  fastfood: FastFoodSettings;
  juice: JuiceSettings;
  lounge: LoungeSettings;
  catering: CateringSettings;
  beauty: SectorSettings;
  barber: SectorSettings;
  gym: SectorSettings;
  yoga: SectorSettings;
  dental: SectorSettings;
  medical: SectorSettings;
  pharmacy: SectorSettings;
  optical: SectorSettings;
  boutique: SectorSettings;
  footwear: SectorSettings;
  electronics: SectorSettings;
  supermarket: SectorSettings;
  cosmetics: SectorSettings;
  furniture: SectorSettings;
  hardware: SectorSettings;
  bookstore: SectorSettings;
  jewelry: SectorSettings;
  hotel: SectorSettings;
  guesthouse: SectorSettings;
  travel: SectorSettings;
  carRental: SectorSettings;
  autoService: SectorSettings;
  carWash: SectorSettings;
  deviceRepair: SectorSettings;
  homeMaintenance: SectorSettings;
  cleaning: SectorSettings;
  printing: SectorSettings;
  events: SectorSettings;
  photo: SectorSettings;
  academy: SectorSettings;
  laundry: SectorSettings;
  petCare: SectorSettings;
  custom: SectorSettings;
  telebirr: { merchantName: string; merchantCode: string; checkoutUrl: string; metadata: KeyValue[] };
  audioLinks: Record<LocaleCode, string>;
  transcripts: Record<LocaleCode, string>;
  localizedContent: LocalizedContent;
  tourismSummary: string;
  historicalMedia: { kind: MediaKind; url: string; title: string; caption: string; assetId: string }[];
  gps: { latitude: string; longitude: string; altitudeMeters: string };
  pdf: { fileUrl: string; fileName: string; assetId: string; fileSizeBytes: string; hostedAssetMetadata: KeyValue[] };
  paymentUrl: string;
  profile: {
    sector: (typeof sectorOptions)[number]["id"];
    entityType: "INDIVIDUAL" | "ORGANIZATION" | "GROUP" | "GOVERNANCE";
    customSectorName: string;
    firstName: string;
    lastName: string;
    role: string;
    mandate: string;
    jurisdiction: string;
    leadership: string;
    members: string;
    organization: string;
    tagline: string;
    bio: string;
    aboutImageUrl: string;
    spotlight: string;
    spotlightType: "banner" | "image" | "video";
    spotlightMediaUrl: string;
    announcements: ProfileAnnouncement[];
    phone: string;
    email: string;
    hours: string;
    website: string;
    address: string;
    mapUrl: string;
    socialLinks: { platform: string; label: string; url: string; avatarUrl?: string }[];
    highlights: string[];
    projects: { title: string; description: string; url: string; imageUrl: string; steps: { title: string; description: string; imageUrl: string; children: { title: string; description: string; attachments: { url: string; fileName: string; mimeType: string; fileSizeBytes?: number }[] }[] }[] }[];
    showcaseMode: "PRODUCT_CATALOG" | "SERVICE_MENU" | "PROJECT_PROCESS";
    products: { name: string; description: string; imageUrl: string; price: string; currency: string; availability: "AVAILABLE" | "OUT_OF_STOCK" | "PREORDER" | "BY_REQUEST"; variants: { title: string; description: string; imageUrl: string; link: string; attachments: { url: string; fileName: string; mimeType: string; fileSizeBytes?: number }[] }[] }[];
    services: { name: string; description: string; imageUrl: string; price: string; currency: string; duration: string }[];
    credentials: { title: string; issuer: string; year: string; fileUrl: string; fileName: string; mimeType: string; allowVisitorDownload: boolean }[];
    reviews: { name: string; role: string; rating: number; quote: string }[];
    customFields: { id: string; label: string; type: ProfileFieldType; value: string }[];
    sectionVisibility: { projects: boolean; credentials: boolean; social: boolean; reviews: boolean; contact: boolean };
    qrPageBackground: string;
    qrEyeColor: string;
    qrFrame: "none" | "square" | "rounded" | "badge" | "circle" | "brand";
    qrDots: "square" | "round" | "circle" | "diamond" | "heart" | "line";
    qrLogoPlacement: "none" | "center" | "above";
  };
};

export const supportedLanguages = uniqueLocaleCodes.map((id) => ({
  id,
  label: localeMetadata[id].nativeName,
  localLabel: localeMetadata[id].nativeName,
})) as { id: LocaleCode; label: string; localLabel: string }[];

function emptyLocaleStrings(): Record<LocaleCode, string> {
  return Object.fromEntries(uniqueLocaleCodes.map((locale) => [locale, ""])) as Record<LocaleCode, string>;
}

export function emptyWizardForm(): WizardForm {
  return {
    purpose: null,
    title: "",
    description: "",
    branding: { brandName: "", logoUrl: "", accentColor: DEFAULT_ACCENT, qrForeground: DEFAULT_QR_FOREGROUND },
    landing: { summary: "", body: "", imageUrl: "", buttonLabel: "", buttonUrl: "" },
    vcard: { fullName: "", firstName: "", lastName: "", phone: "", email: "", organization: "", jobTitle: "", shortBio: "", workingHours: "", website: "", address: "", location: "", locationMapUrl: "", bannerImageUrl: "", verificationImages: [], portfolioItems: [], socialProfiles: emptyVCardSocialProfiles(), pageBackground: "#F1F5F9", cardBackground: "#FFFFFF", surfaceBackground: "#F8FAFC", textColor: "#0F172A", mutedTextColor: "#475569", profileImagePlacement: "center", profileImageShape: "circle" },
    socialLinks: [],
    menuSectorId: "",
    menuItems: [{ name: "", category: "", categoryDescription: "", priceETB: "", currency: "ETB", description: "", imageUrl: "", imageUrls: [], isAvailable: true, dietaryTags: [] }],
    restaurant: emptyRestaurantSettings(),
    cafe: emptyCafeSettings(),
    bakery: emptyBakerySettings(),
    fastfood: emptyFastFoodSettings(),
    juice: emptyJuiceSettings(),
    lounge: emptyLoungeSettings(),
    catering: emptyCateringSettings(),
    beauty: emptySectorSettings("beauty-salon-spa"),
    barber: emptySectorSettings("barbershop-grooming"),
    gym: emptySectorSettings("gym-fitness-center"),
    yoga: emptySectorSettings("yoga-pilates-studio"),
    dental: emptySectorSettings("dental-clinic-care"),
    medical: emptySectorSettings("medical-clinic-specialist"),
    pharmacy: emptySectorSettings("pharmacy-medical-supplies"),
    optical: emptySectorSettings("optical-eyewear-shop"),
    boutique: emptySectorSettings("boutique-clothing-store"),
    footwear: emptySectorSettings("footwear-accessories"),
    electronics: emptySectorSettings("electronics-mobile-shop"),
    supermarket: emptySectorSettings("supermarket-grocery"),
    cosmetics: emptySectorSettings("cosmetics-perfume-skincare"),
    furniture: emptySectorSettings("furniture-home-decor"),
    hardware: emptySectorSettings("hardware-construction"),
    bookstore: emptySectorSettings("bookstore-stationery-gifts"),
    jewelry: emptySectorSettings("jewelry-watch-shop"),
    hotel: emptySectorSettings("hotel-resort"),
    guesthouse: emptySectorSettings("guesthouse-bnb"),
    travel: emptySectorSettings("tour-travel-agency"),
    carRental: emptySectorSettings("car-rental-shuttle"),
    autoService: emptySectorSettings("auto-service-garage"),
    carWash: emptySectorSettings("car-wash-detailing"),
    deviceRepair: emptySectorSettings("phone-laptop-repair"),
    homeMaintenance: emptySectorSettings("home-maintenance"),
    cleaning: emptySectorSettings("cleaning-housekeeping"),
    printing: emptySectorSettings("printing-design-copy"),
    events: emptySectorSettings("event-planner-decoration"),
    photo: emptySectorSettings("photography-videography"),
    academy: emptySectorSettings("training-academy-tutoring"),
    laundry: emptySectorSettings("laundry-dry-cleaning"),
    petCare: emptySectorSettings("pet-care-veterinary"),
    custom: emptySectorSettings("custom-business-other"),
    telebirr: { merchantName: "", merchantCode: "", checkoutUrl: "", metadata: [] },
    audioLinks: emptyLocaleStrings(),
    transcripts: emptyLocaleStrings(),
    localizedContent: {},
    tourismSummary: "",
    historicalMedia: [],
    gps: { latitude: "", longitude: "", altitudeMeters: "" },
    pdf: { fileUrl: "", fileName: "", assetId: "", fileSizeBytes: "", hostedAssetMetadata: [] },
    paymentUrl: "",
    profile: {
      sector: "OTHER",
      entityType: "ORGANIZATION",
      customSectorName: "",
      firstName: "",
      lastName: "",
      role: "",
      mandate: "",
      jurisdiction: "",
      leadership: "",
      members: "",
      organization: "",
      tagline: "",
      bio: "",
      aboutImageUrl: "",
      spotlight: "",
      spotlightType: "banner",
      spotlightMediaUrl: "",
      announcements: [],
      phone: "",
      email: "",
      hours: "",
      website: "",
      address: "",
      mapUrl: "",
      socialLinks: [],
      highlights: [],
      projects: [],
      showcaseMode: "PROJECT_PROCESS",
      products: [],
      services: [],
      credentials: [],
      reviews: [],
      customFields: [],
      sectionVisibility: { projects: true, credentials: true, social: true, reviews: true, contact: true },
      qrPageBackground: "#FFFFFF",
      qrEyeColor: DEFAULT_QR_FOREGROUND,
      qrFrame: "rounded",
      qrDots: "square",
      qrLogoPlacement: "center",
    },
  };
}

function normalizeWithDefaults<T>(value: unknown, defaults: T): T {
  if (Array.isArray(defaults)) return (Array.isArray(value) ? value : defaults) as T;
  if (defaults && typeof defaults === "object") {
    const source = value && typeof value === "object" ? value as Record<string, unknown> : {};
    return Object.fromEntries(Object.entries(defaults as Record<string, unknown>).map(([key, fallback]) => [key, normalizeWithDefaults(source[key], fallback)])) as T;
  }
  return (value === undefined || value === null ? defaults : value) as T;
}

export function normalizeWizardForm(value: unknown): WizardForm {
  return normalizeWithDefaults(value, emptyWizardForm());
}

export function destinationForPurpose(purpose: WizardPurpose): "SECTOR_PROFILE" | "LANDING_PAGE" | "VCARD" | "MENU" | "TOURISM_AUDIO" | "PDF" | "URL" {
  if (purpose === "SECTOR_PROFILE") return "SECTOR_PROFILE";
  return purpose === "LOCAL_PAYMENTS" ? "URL" : purpose;
}

function valueAt(source: Record<string, unknown>, key: string): unknown {
  return source[key];
}

function stringAt(source: Record<string, unknown>, key: string): string {
  const value = source[key];
  return typeof value === "string" ? value : "";
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function dynamicAttributesFrom(value: unknown): DynamicAttributes | undefined {
  const source = asRecord(value);
  const filters = Array.isArray(source.filters) ? source.filters.filter((item): item is string => typeof item === "string" && Boolean(item.trim())).map((item) => item.trim()) : undefined;
  const stringMap = (candidate: unknown): Record<string, string[]> | undefined => {
    const record = asRecord(candidate);
    const entries = Object.entries(record).flatMap(([key, items]) => Array.isArray(items) ? [[key, items.filter((item): item is string => typeof item === "string" && Boolean(item.trim())).map((item) => item.trim())]] as const : []);
    return entries.length ? Object.fromEntries(entries) : undefined;
  };
  const booleanMap = (candidate: unknown): Record<string, boolean> | undefined => {
    const record = asRecord(candidate);
    const entries = Object.entries(record).filter(([, item]) => typeof item === "boolean") as [string, boolean][];
    return entries.length ? Object.fromEntries(entries) : undefined;
  };
  const attributes: DynamicAttributes = {
    ...(filters?.length ? { filters } : {}),
    ...(stringMap(source.variants) ? { variants: stringMap(source.variants) } : {}),
    ...(stringMap(source.slots) ? { slots: stringMap(source.slots) } : {}),
    ...(booleanMap(source.checklists) ? { checklists: booleanMap(source.checklists) } : {}),
    ...(typeof source.depositIntent === "boolean" ? { depositIntent: source.depositIntent } : {}),
  };
  return Object.keys(attributes).length ? attributes : undefined;
}

function dynamicAttributesForPayload(value: DynamicAttributes | undefined): DynamicAttributes | undefined {
  const attributes = dynamicAttributesFrom(value);
  return attributes ? attributes : undefined;
}

function recordToPairs(value: unknown): KeyValue[] {
  const record = asRecord(value);
  return Object.entries(record).flatMap(([key, item]) => typeof item === "string" ? [{ key, value: item }] : []);
}

function mediaKind(value: unknown): MediaKind {
  return value === "IMAGE" || value === "VIDEO" || value === "AUDIO" || value === "DOCUMENT" ? value : "DOCUMENT";
}

const legacyLocaleKeys: Partial<Record<LocaleCode, string>> = {
  en: "english",
  am: "amharic",
  om: "afaanOromoo",
  ti: "tigrigna",
};

function localeStringsFrom(value: unknown): Record<LocaleCode, string> {
  const source = asRecord(value);
  const entries = uniqueLocaleCodes.map((locale) => [
    locale,
    stringAt(source, locale) || stringAt(source, legacyLocaleKeys[locale] ?? ""),
  ] as const);
  return Object.fromEntries(entries) as Record<LocaleCode, string>;
}

function localizedContentFrom(value: unknown): LocalizedContent {
  const source = asRecord(value);
  const allowedFields = ["title", "description", "summary", "body", "buttonLabel", "displayName"] as const;
  const localized: LocalizedContent = {};
  for (const locale of uniqueLocaleCodes) {
    const entry = asRecord(source[locale]);
    const copy = Object.fromEntries(allowedFields.flatMap((field) => {
      const text = entry[field];
      return typeof text === "string" && text.trim() ? [[field, text]] : [];
    })) as LocalizedTextOverride;
    const fields = asRecord(entry.fields);
    const textFields = Object.fromEntries(Object.entries(fields).filter(([, text]) => typeof text === "string" && text.trim())) as Record<string, string>;
    if (Object.keys(textFields).length) copy.fields = textFields;
    if (Object.keys(copy).length) localized[locale] = copy;
  }
  return localized;
}

function vCardShapeFrom(value: string): WizardForm["vcard"]["profileImageShape"] {
  if (["circle", "squircle", "arch", "roundedSquare", "hexagon", "octagon", "pill", "diamond", "doubleCircle", "square"].includes(value)) {
    return value as WizardForm["vcard"]["profileImageShape"];
  }
  if (value === "rounded") return "roundedSquare";
  if (value === "flower" || value === "badge") return value === "flower" ? "octagon" : "hexagon";
  if (value === "heart") return "diamond";
  return "circle";
}


function sectorSettingsFromExperience(exp: Record<string, unknown>, fallback: SectorSettings, sectorId: RemainingSectorId): SectorSettings {
  const payments = Array.isArray(exp.paymentMethods) ? exp.paymentMethods : [];
  const contact = asRecord(exp.contact);
  const messagingFields = Object.fromEntries(["messagingProfiles", "messagingMainPage", "messagingLinks", "customMessagingLinks"].flatMap((field) => {
    const value = exp[field] !== undefined ? exp[field] : contact[field];
    return value === undefined ? [] : [[field, value]];
  }));
  const extras = Object.fromEntries(remainingSectorConfigs[sectorId].extras.map((extra) => {
    if (extra.kind === "toggleNote") return [extra.key, exp[extra.key] === true];
    return [extra.key, stringAt(exp, extra.key)];
  }));
  return { ...fallback,
    tagline: stringAt(exp, "tagline"), heroImageUrl: stringAt(exp, "heroImageUrl"),
    vibeTags: Array.isArray(exp.vibeTags) ? exp.vibeTags.filter((tag): tag is string => typeof tag === "string") : [],
    hours: stringAt(exp, "hours") || fallback.hours, isOpen: exp.isOpen !== false,
    tableCount: typeof exp.tableCount === "number" ? String(exp.tableCount) : "", address: stringAt(exp, "address"),
    contactPhone: stringAt(contact, "phone"), contactEmail: stringAt(contact, "email"),
    socialLinks: Array.isArray(exp.socialLinks) ? (exp.socialLinks as SectorSettings["socialLinks"]) : Array.isArray(contact.socialLinks) ? (contact.socialLinks as SectorSettings["socialLinks"]) : [],
    socialProfiles: (exp.socialProfiles ?? contact.socialProfiles) as SectorSettings["socialProfiles"] ?? {},
    socialMainPage: (exp.socialMainPage ?? contact.socialMainPage) as SectorSettings["socialMainPage"] ?? {},
    customSocialLinks: Array.isArray(exp.customSocialLinks) ? (exp.customSocialLinks as SectorSettings["customSocialLinks"]) : Array.isArray(contact.customSocialLinks) ? (contact.customSocialLinks as SectorSettings["customSocialLinks"]) : [],
    countryRegion: stringAt(exp, "countryRegion") || fallback.countryRegion, currency: stringAt(exp, "currency") || fallback.currency,
    moodFilter: "", moodFilters: [],
    wifiEnabled: remainingSectorConfigs[sectorId].builder.showWifi ? asRecord(exp.wifi).enabled === true : false, wifiSsid: stringAt(asRecord(exp.wifi), "ssid"), wifiPassword: stringAt(asRecord(exp.wifi), "password"),
    categoryOrder: Array.isArray(exp.categoryOrder) ? exp.categoryOrder.filter((name): name is string => typeof name === "string") : fallback.categoryOrder,
    sortMode: (["featured", "popular", "price-low", "price-high"].includes(stringAt(exp, "sortMode")) ? stringAt(exp, "sortMode") : fallback.sortMode) as SectorSettings["sortMode"],
    tableOrderingEnabled: asRecord(exp.tableOrdering).enabled === true, tableNumberFrom: typeof asRecord(exp.tableOrdering).from === "number" ? String(asRecord(exp.tableOrdering).from) : "", tableNumberTo: typeof asRecord(exp.tableOrdering).to === "number" ? String(asRecord(exp.tableOrdering).to) : "",
    pickupEnabled: asRecord(exp.service).pickup !== false, takeawayEnabled: false, callBaristaEnabled: asRecord(exp.service).callBarista !== false,
    sharedTableEnabled: exp.sharedTableEnabled === true,
    baristaStatusEnabled: asRecord(exp.barista).enabled === true, baristaStatus: stringAt(asRecord(exp.barista), "status") || fallback.baristaStatus, baristaNote: stringAt(asRecord(exp.barista), "note"),
    paymentRegion: (['GLOBAL','ETHIOPIA','CUSTOM'].includes(stringAt(exp, 'paymentRegion')) ? stringAt(exp, 'paymentRegion') : fallback.paymentRegion) as SectorSettings['paymentRegion'],
    paymentMethods: payments.length ? payments.map((value) => { const method = asRecord(value); return { id: stringAt(method, 'id'), name: stringAt(method, 'name'), enabled: method.enabled === true, link: stringAt(method, 'link'), note: stringAt(method, 'note') }; }) : fallback.paymentMethods,
    telegramNotifications: asRecord(exp.notifications).telegram === true, dashboardSoundNotifications: asRecord(exp.notifications).dashboardSound !== false, smsNotifications: asRecord(exp.notifications).sms === true,
    brandPrimaryColor: stringAt(exp, 'brandPrimaryColor') || fallback.brandPrimaryColor, brandAccentColor: stringAt(exp, 'brandAccentColor') || fallback.brandAccentColor, brandSurfaceColor: stringAt(exp, 'brandSurfaceColor') || fallback.brandSurfaceColor, brandTextColor: stringAt(exp, 'brandTextColor') || fallback.brandTextColor,
    promoBanners: Array.isArray(exp.promoBanners) ? exp.promoBanners.flatMap((value) => { const banner = asRecord(value); const title = stringAt(banner, 'title'); const text = stringAt(banner, 'text'); const imageUrl = stringAt(banner, 'imageUrl'); const link = stringAt(banner, 'link'); return title || text || imageUrl ? [{ title, text, imageUrl, link }] : []; }) : [],
    communityCards: Array.isArray(exp.communityCards) ? exp.communityCards.flatMap((value) => { const card = asRecord(value); return stringAt(card, "title") || stringAt(card, "text") ? [{ title: stringAt(card, "title"), text: stringAt(card, "text"), link: stringAt(card, "link") }] : []; }) : [],
    centerLogo: exp.centerLogo !== false, badgeTemplate: stringAt(exp, 'badgeTemplate') || fallback.badgeTemplate,
    dynamicAttributes: dynamicAttributesFrom(exp.dynamicAttributes) ?? fallback.dynamicAttributes,
    ...extras,
    ...messagingFields,
  };
}

const remainingSectorExperienceKeys: Record<RemainingSectorId, string> = {
  "beauty-salon-spa": "beautySalonSpaExperience",
  "barbershop-grooming": "barbershopGroomingExperience",
  "gym-fitness-center": "gymFitnessCenterExperience",
  "yoga-pilates-studio": "yogaPilatesStudioExperience",
  "dental-clinic-care": "dentalClinicCareExperience",
  "medical-clinic-specialist": "medicalClinicSpecialistExperience",
  "pharmacy-medical-supplies": "pharmacyMedicalSuppliesExperience",
  "optical-eyewear-shop": "opticalEyewearShopExperience",
  "boutique-clothing-store": "boutiqueClothingStoreExperience",
  "footwear-accessories": "footwearAccessoriesExperience",
  "electronics-mobile-shop": "electronicsMobileShopExperience",
  "supermarket-grocery": "supermarketGroceryExperience",
  "cosmetics-perfume-skincare": "cosmeticsPerfumeSkincareExperience",
  "furniture-home-decor": "furnitureHomeDecorExperience",
  "hardware-construction": "hardwareConstructionExperience",
  "bookstore-stationery-gifts": "bookstoreStationeryGiftsExperience",
  "jewelry-watch-shop": "jewelryWatchShopExperience",
  "hotel-resort": "hotelResortExperience",
  "guesthouse-bnb": "guesthouseBnbExperience",
  "tour-travel-agency": "tourTravelAgencyExperience",
  "car-rental-shuttle": "carRentalShuttleExperience",
  "auto-service-garage": "autoServiceGarageExperience",
  "car-wash-detailing": "carWashDetailingExperience",
  "phone-laptop-repair": "phoneLaptopRepairExperience",
  "home-maintenance": "homeMaintenanceExperience",
  "cleaning-housekeeping": "cleaningHousekeepingExperience",
  "printing-design-copy": "printingDesignCopyExperience",
  "event-planner-decoration": "eventPlannerDecorationExperience",
  "photography-videography": "photographyVideographyExperience",
  "training-academy-tutoring": "trainingAcademyTutoringExperience",
  "laundry-dry-cleaning": "laundryDryCleaningExperience",
  "pet-care-veterinary": "petCareVeterinaryExperience",
  "custom-business-other": "customBusinessOtherExperience",
};

const remainingSectorSettingsKeys: Record<RemainingSectorId, string> = {
  "beauty-salon-spa": "beauty",
  "barbershop-grooming": "barber",
  "gym-fitness-center": "gym",
  "yoga-pilates-studio": "yoga",
  "dental-clinic-care": "dental",
  "medical-clinic-specialist": "medical",
  "pharmacy-medical-supplies": "pharmacy",
  "optical-eyewear-shop": "optical",
  "boutique-clothing-store": "boutique",
  "footwear-accessories": "footwear",
  "electronics-mobile-shop": "electronics",
  "supermarket-grocery": "supermarket",
  "cosmetics-perfume-skincare": "cosmetics",
  "furniture-home-decor": "furniture",
  "hardware-construction": "hardware",
  "bookstore-stationery-gifts": "bookstore",
  "jewelry-watch-shop": "jewelry",
  "hotel-resort": "hotel",
  "guesthouse-bnb": "guesthouse",
  "tour-travel-agency": "travel",
  "car-rental-shuttle": "carRental",
  "auto-service-garage": "autoService",
  "car-wash-detailing": "carWash",
  "phone-laptop-repair": "deviceRepair",
  "home-maintenance": "homeMaintenance",
  "cleaning-housekeeping": "cleaning",
  "printing-design-copy": "printing",
  "event-planner-decoration": "events",
  "photography-videography": "photo",
  "training-academy-tutoring": "academy",
  "laundry-dry-cleaning": "laundry",
  "pet-care-veterinary": "petCare",
  "custom-business-other": "custom",
};

export function formFromRecord(destinationType: string, payloadValue: unknown, title: string, description: string | null): WizardForm {
  const form = emptyWizardForm();
  const payload = asRecord(payloadValue);
  form.title = title;
  form.description = description ?? "";
  const branding = asRecord(valueAt(payload, "branding"));
  form.branding = {
    brandName: stringAt(branding, "brandName"),
    logoUrl: stringAt(branding, "logoUrl"),
    accentColor: stringAt(branding, "accentColor") || DEFAULT_ACCENT,
    qrForeground: stringAt(branding, "qrForeground") || DEFAULT_QR_FOREGROUND,
  };
  form.localizedContent = localizedContentFrom(valueAt(payload, "localizedContent"));

  if (destinationType === "SECTOR_PROFILE") {
    const profile = asRecord(payload);
    const visibility = asRecord(profile.sectionVisibility);
    const rows = (key: string) => Array.isArray(profile[key]) ? profile[key] as unknown[] : [];
    const announcements = normalizeAnnouncements(profile.announcements ?? profile._announcements);
    const legacyAnnouncements = normalizeAnnouncements(undefined, {
      text: profile.spotlight ?? profile._spotlightText,
      badge: profile._spotlightTitle,
      link: profile._announcementLink,
      spotlightType: profile.spotlightType ?? profile._spotlightType,
      spotlightMediaUrl: profile.spotlightMediaUrl ?? profile._spotlightMediaUrl ?? profile._spotlightImage ?? profile._spotlightVideo,
    });
    for (const item of legacyAnnouncements) {
      const duplicate = announcements.some((existing) => (item.mediaUrl && existing.mediaUrl === item.mediaUrl) || (item.text && existing.text.trim() === item.text.trim() && existing.type === item.type));
      if (!duplicate) announcements.push(item);
    }
    form.purpose = "SECTOR_PROFILE";
    form.title = `${stringAt(profile, "firstName")} ${stringAt(profile, "lastName")}`.trim() || title;
    form.profile = {
      ...form.profile,
      sector: stringAt(profile, "sector") as WizardForm["profile"]["sector"],
      entityType: (stringAt(profile, "entityType") || "ORGANIZATION") as WizardForm["profile"]["entityType"],
      customSectorName: stringAt(profile, "customSectorName"),
      firstName: stringAt(profile, "firstName"),
      lastName: stringAt(profile, "lastName"),
      role: stringAt(profile, "role"),
      mandate: stringAt(profile, "mandate"),
      jurisdiction: stringAt(profile, "jurisdiction"),
      leadership: stringAt(profile, "leadership"),
      members: stringAt(profile, "members"),
      organization: stringAt(profile, "organization"),
      tagline: stringAt(profile, "tagline"),
      bio: stringAt(profile, "bio"),
      aboutImageUrl: stringAt(profile, "aboutImageUrl"),
      spotlight: "",
      spotlightType: "banner",
      spotlightMediaUrl: "",
      announcements: announcements.slice(0, 5),
      phone: stringAt(profile, "phone"),
      email: stringAt(profile, "email"),
      hours: stringAt(profile, "hours"),
      website: stringAt(profile, "website"),
      address: stringAt(profile, "address"),
      mapUrl: stringAt(profile, "mapUrl"),
      socialLinks: rows("socialLinks").map((item) => { const row = asRecord(item); return { platform: stringAt(row, "platform"), label: stringAt(row, "label"), url: stringAt(row, "url"), avatarUrl: stringAt(row, "avatarUrl") }; }),
      highlights: rows("highlights").filter((item): item is string => typeof item === "string"),
      projects: rows("projects").map((item) => { const row = asRecord(item); const steps = Array.isArray(row.steps) ? row.steps.map((step) => asRecord(step)) : []; return { title: stringAt(row, "title"), description: stringAt(row, "description"), url: stringAt(row, "url"), imageUrl: stringAt(row, "imageUrl"), steps: steps.map((step) => ({ title: stringAt(step, "title"), description: stringAt(step, "description"), imageUrl: stringAt(step, "imageUrl"), children: Array.isArray(step.children) ? step.children.map((value) => { const child = asRecord(value); return { title: stringAt(child, "title"), description: stringAt(child, "description"), attachments: Array.isArray(child.attachments) ? child.attachments.map((entry) => { const file = asRecord(entry); return { url: stringAt(file, "url"), fileName: stringAt(file, "fileName"), mimeType: stringAt(file, "mimeType"), fileSizeBytes: typeof file.fileSizeBytes === "number" ? file.fileSizeBytes : undefined }; }) : [] }; }) : [] })) }; }),
      showcaseMode: (stringAt(profile, "showcaseMode") || defaultShowcaseMode(stringAt(profile, "sector"))) as WizardForm["profile"]["showcaseMode"],
      products: rows("products").map((item) => { const row = asRecord(item); const variants = Array.isArray(row.variants) ? row.variants.map(asRecord) : []; return { name: stringAt(row, "name"), description: stringAt(row, "description"), imageUrl: stringAt(row, "imageUrl"), price: typeof row.price === "number" ? String(row.price) : "", currency: stringAt(row, "currency") || "ETB", availability: (stringAt(row, "availability") || "AVAILABLE") as WizardForm["profile"]["products"][number]["availability"], variants: variants.map((variant) => ({ title: stringAt(variant, "title"), description: stringAt(variant, "description"), imageUrl: stringAt(variant, "imageUrl"), link: stringAt(variant, "link"), attachments: Array.isArray(variant.attachments) ? variant.attachments.map((entry) => { const attachment = asRecord(entry); return { url: stringAt(attachment, "url"), fileName: stringAt(attachment, "fileName"), mimeType: stringAt(attachment, "mimeType") }; }) : [] })) }; }),
      services: rows("services").map((item) => { const row = asRecord(item); return { name: stringAt(row, "name"), description: stringAt(row, "description"), imageUrl: stringAt(row, "imageUrl"), price: typeof row.price === "number" ? String(row.price) : "", currency: stringAt(row, "currency") || "ETB", duration: stringAt(row, "duration") }; }),
      credentials: rows("credentials").map((item) => { const row = asRecord(item); return { title: stringAt(row, "title"), issuer: stringAt(row, "issuer"), year: stringAt(row, "year"), fileUrl: stringAt(row, "fileUrl"), fileName: stringAt(row, "fileName"), mimeType: stringAt(row, "mimeType") || "application/pdf", allowVisitorDownload: row.allowVisitorDownload === true }; }),
      reviews: rows("reviews").map((item) => { const row = asRecord(item); return { name: stringAt(row, "name"), role: stringAt(row, "role"), rating: typeof row.rating === "number" ? row.rating : 5, quote: stringAt(row, "quote") }; }),
      customFields: rows("customFields").map((item) => { const row = asRecord(item); return { id: stringAt(row, "id"), label: stringAt(row, "label"), type: stringAt(row, "type") as WizardForm["profile"]["customFields"][number]["type"], value: stringAt(row, "value") }; }),
      sectionVisibility: { projects: visibility.projects !== false, credentials: visibility.credentials !== false, social: visibility.social !== false, reviews: visibility.reviews !== false, contact: visibility.contact !== false },
      qrPageBackground: stringAt(profile, "qrPageBackground") || "#FFFFFF",
      qrEyeColor: stringAt(profile, "qrEyeColor") || DEFAULT_QR_FOREGROUND,
      qrFrame: (stringAt(profile, "qrFrame") || "rounded") as WizardForm["profile"]["qrFrame"],
      qrDots: (stringAt(profile, "qrDots") || "square") as WizardForm["profile"]["qrDots"],
      qrLogoPlacement: (stringAt(profile, "qrLogoPlacement") || "center") as WizardForm["profile"]["qrLogoPlacement"],
    };
    return normalizeWizardForm(form);
  }

  if (destinationType === "LANDING_PAGE") {
    form.purpose = "LANDING_PAGE";
    form.landing = {
      summary: stringAt(payload, "summary"),
      body: stringAt(payload, "body"),
      imageUrl: stringAt(payload, "imageUrl"),
      buttonLabel: stringAt(payload, "buttonLabel"),
      buttonUrl: stringAt(payload, "buttonUrl"),
    };
    form.title = stringAt(payload, "title") || title;
  } else if (destinationType === "VCARD") {
    form.purpose = "VCARD";
    const firstName = stringAt(payload, "firstName");
    const lastName = stringAt(payload, "lastName");
    form.vcard = {
      fullName: stringAt(payload, "fullName") || `${firstName} ${lastName}`.trim(),
      firstName,
      lastName,
      phone: stringAt(payload, "phone"),
      email: stringAt(payload, "email"),
      organization: stringAt(payload, "organization"),
      jobTitle: stringAt(payload, "jobTitle"),
      shortBio: stringAt(payload, "shortBio") || stringAt(payload, "description"),
      workingHours: stringAt(payload, "workingHours"),
      website: stringAt(payload, "website"),
      address: stringAt(payload, "address"),
      location: stringAt(payload, "location") || stringAt(payload, "address"),
      locationMapUrl: stringAt(payload, "locationMapUrl"),
      bannerImageUrl: stringAt(payload, "bannerImageUrl"),
      verificationImages: Array.isArray(valueAt(payload, "verificationImages"))
        ? (valueAt(payload, "verificationImages") as unknown[]).flatMap((value) => { const item = asRecord(value); const imageUrl = stringAt(item, "imageUrl"); return imageUrl ? [{ imageUrl, caption: stringAt(item, "caption") }] : []; })
        : stringAt(payload, "verificationImageUrl") ? [{ imageUrl: stringAt(payload, "verificationImageUrl"), caption: "" }] : [],
      portfolioItems: Array.isArray(valueAt(payload, "portfolioItems"))
        ? (valueAt(payload, "portfolioItems") as unknown[]).map((value) => {
            const item = asRecord(value);
            return { imageUrl: stringAt(item, "imageUrl"), caption: stringAt(item, "caption") };
          })
        : [],
      socialProfiles: emptyVCardSocialProfiles(),
      pageBackground: stringAt(payload, "pageBackground") || form.vcard.pageBackground,
      cardBackground: stringAt(payload, "cardBackground") || form.vcard.cardBackground,
      surfaceBackground: stringAt(payload, "surfaceBackground") || form.vcard.surfaceBackground,
      textColor: stringAt(payload, "textColor") || form.vcard.textColor,
      mutedTextColor: stringAt(payload, "mutedTextColor") || form.vcard.mutedTextColor,
      profileImagePlacement: (["center", "top", "left", "right", "bannerOverlap"].includes(stringAt(payload, "profileImagePlacement")) ? stringAt(payload, "profileImagePlacement") : form.vcard.profileImagePlacement) as WizardForm["vcard"]["profileImagePlacement"],
      profileImageShape: vCardShapeFrom(stringAt(payload, "profileImageShape")),
    };
    const qrFrame = stringAt(payload, "qrFrame");
    const qrDots = stringAt(payload, "qrDots");
    const qrLogoPlacement = stringAt(payload, "qrLogoPlacement");
    form.profile = {
      ...form.profile,
      qrPageBackground: stringAt(payload, "qrPageBackground") || form.profile.qrPageBackground,
      qrEyeColor: stringAt(payload, "qrEyeColor") || form.profile.qrEyeColor,
      qrFrame: (["none", "square", "rounded", "badge", "circle", "brand"].includes(qrFrame) ? qrFrame : form.profile.qrFrame) as WizardForm["profile"]["qrFrame"],
      qrDots: (["square", "round", "circle", "diamond", "heart", "line"].includes(qrDots) ? qrDots : form.profile.qrDots) as WizardForm["profile"]["qrDots"],
      qrLogoPlacement: qrLogoPlacement === "none" || qrLogoPlacement === "center" || qrLogoPlacement === "above" ? qrLogoPlacement : form.profile.qrLogoPlacement,
    };
    form.socialLinks = [];
    if (Array.isArray(valueAt(payload, "socialLinks"))) {
      for (const value of valueAt(payload, "socialLinks") as unknown[]) {
        const link = asRecord(value);
        const platform = stringAt(link, "platform");
        const url = stringAt(link, "url");
        const preset = vCardSocialPresetForPlatform(platform);
        if (preset && !form.vcard.socialProfiles[preset]) {
          form.vcard.socialProfiles[preset] = vCardSocialInputFromUrl(preset, url);
        } else {
          form.socialLinks.push({ platform, label: stringAt(link, "label"), url });
        }
      }
    }
  } else if (destinationType === "MENU") {
    form.purpose = "MENU";
    form.title = stringAt(payload, "displayName") || title;
    form.description = stringAt(payload, "description") || form.description;
    const parsedSectorId = stringAt(payload, "sectorId");
    form.menuSectorId = businessSectorIds.find((sectorId) => sectorId === parsedSectorId) ?? "";
    const qrFrame = stringAt(payload, "qrFrame");
    const qrDots = stringAt(payload, "qrDots");
    const qrLogoPlacement = stringAt(payload, "qrLogoPlacement");
    form.profile = {
      ...form.profile,
      qrPageBackground: stringAt(payload, "qrPageBackground") || form.profile.qrPageBackground,
      qrEyeColor: stringAt(payload, "qrEyeColor") || form.profile.qrEyeColor,
      qrFrame: (["none", "square", "rounded", "badge", "circle", "brand"].includes(qrFrame) ? qrFrame : form.profile.qrFrame) as WizardForm["profile"]["qrFrame"],
      qrDots: (["square", "round", "circle", "diamond", "heart", "line"].includes(qrDots) ? qrDots : form.profile.qrDots) as WizardForm["profile"]["qrDots"],
      qrLogoPlacement: (["none", "center", "above"].includes(qrLogoPlacement) ? qrLogoPlacement : form.profile.qrLogoPlacement) as WizardForm["profile"]["qrLogoPlacement"],
    };
    const categories = Array.isArray(valueAt(payload, "categories")) ? valueAt(payload, "categories") as unknown[] : [];
    form.menuItems = categories.flatMap((value) => {
      const category = asRecord(value);
      const items = Array.isArray(valueAt(category, "items")) ? valueAt(category, "items") as unknown[] : [];
      return items.map((itemValue) => {
        const item = asRecord(itemValue);
        const price = item["priceETB"];
        const legacyImageUrl = stringAt(item, "imageUrl");
        const imageUrls = Array.isArray(item.imageUrls) ? item.imageUrls.filter((url): url is string => typeof url === "string" && Boolean(url.trim())).slice(0, 3) : legacyImageUrl ? [legacyImageUrl] : [];
        return {
          name: stringAt(item, "name"),
          category: stringAt(category, "name") || "Main menu",
          categoryDescription: stringAt(category, "description"),
          priceETB: typeof price === "number" ? String(price) : "",
          currency: stringAt(item, "currency") || "ETB",
          description: stringAt(item, "description"),
          imageUrl: imageUrls[0] ?? legacyImageUrl,
          imageUrls,
          isAvailable: item["isAvailable"] !== false,
          dietaryTags: Array.isArray(item["dietaryTags"]) ? item["dietaryTags"].filter((tag): tag is string => typeof tag === "string") : [],
          modifiers: Array.isArray(item.modifiers) ? item.modifiers.flatMap((modifier) => { const row = asRecord(modifier); const group = stringAt(row, "group"); const options = Array.isArray(row.options) ? row.options.filter((option): option is string => typeof option === "string") : []; return group && options.length ? [{ group, options, required: row.required === true }] : []; }) : [],
          originTags: Array.isArray(item.originTags) ? item.originTags.filter((tag): tag is string => typeof tag === "string") : [],
          moodTags: Array.isArray(item.moodTags) ? item.moodTags.filter((tag): tag is string => typeof tag === "string") : [],
          dynamicAttributes: dynamicAttributesFrom(item.dynamicAttributes),
        };
      });
    });
    if (!form.menuItems.length) form.menuItems = emptyWizardForm().menuItems;
    const cafe = asRecord(valueAt(payload, "cafeExperience"));
    if (Object.keys(cafe).length) {
      const cafePayments = Array.isArray(cafe.paymentMethods) ? cafe.paymentMethods : [];
      form.cafe = { ...form.cafe,
        tagline: stringAt(cafe, "tagline"), heroImageUrl: stringAt(cafe, "heroImageUrl"),
        vibeTags: Array.isArray(cafe.vibeTags) ? cafe.vibeTags.filter((tag): tag is string => typeof tag === "string") : [],
        hours: stringAt(cafe, "hours") || form.cafe.hours, isOpen: cafe.isOpen !== false,
        tableCount: typeof cafe.tableCount === "number" ? String(cafe.tableCount) : "", address: stringAt(cafe, "address"),
        contactPhone: stringAt(asRecord(cafe.contact), "phone"), contactEmail: stringAt(asRecord(cafe.contact), "email"),
        socialLinks: Array.isArray(asRecord(cafe.contact).socialLinks) ? (asRecord(cafe.contact).socialLinks as CafeSettings["socialLinks"]) : [],
        socialProfiles: asRecord(cafe.contact).socialProfiles as CafeSettings["socialProfiles"] ?? {},
        socialMainPage: asRecord(cafe.contact).socialMainPage as CafeSettings["socialMainPage"] ?? {},
        customSocialLinks: Array.isArray(asRecord(cafe.contact).customSocialLinks) ? (asRecord(cafe.contact).customSocialLinks as CafeSettings["customSocialLinks"]) : [],
        countryRegion: stringAt(cafe, "countryRegion") || form.cafe.countryRegion, currency: stringAt(cafe, "currency") || form.cafe.currency,
        moodFilter: stringAt(cafe, "moodFilter"), moodFilters: Array.isArray(cafe.moodFilters) ? cafe.moodFilters.filter((value): value is string => typeof value === "string") : [],
        wifiEnabled: asRecord(cafe.wifi).enabled === true, wifiSsid: stringAt(asRecord(cafe.wifi), "ssid"), wifiPassword: stringAt(asRecord(cafe.wifi), "password"),
        categoryOrder: Array.isArray(cafe.categoryOrder) ? cafe.categoryOrder.filter((name): name is string => typeof name === "string") : form.cafe.categoryOrder,
        sortMode: (["featured", "popular", "price-low", "price-high"].includes(stringAt(cafe, "sortMode")) ? stringAt(cafe, "sortMode") : form.cafe.sortMode) as CafeSettings["sortMode"],
        tableOrderingEnabled: asRecord(cafe.tableOrdering).enabled === true, tableNumberFrom: typeof asRecord(cafe.tableOrdering).from === "number" ? String(asRecord(cafe.tableOrdering).from) : "1", tableNumberTo: typeof asRecord(cafe.tableOrdering).to === "number" ? String(asRecord(cafe.tableOrdering).to) : "24",
        pickupEnabled: asRecord(cafe.service).pickup !== false, takeawayEnabled: asRecord(cafe.service).takeaway !== false, callBaristaEnabled: asRecord(cafe.service).callBarista !== false,
        sharedTableEnabled: cafe.sharedTableEnabled === true,
        baristaStatusEnabled: asRecord(cafe.barista).enabled === true, baristaStatus: stringAt(asRecord(cafe.barista), "status") || form.cafe.baristaStatus, baristaNote: stringAt(asRecord(cafe.barista), "note"),
        paymentRegion: (['GLOBAL','ETHIOPIA','CUSTOM'].includes(stringAt(cafe, 'paymentRegion')) ? stringAt(cafe, 'paymentRegion') : form.cafe.paymentRegion) as CafeSettings['paymentRegion'],
        paymentMethods: cafePayments.length ? cafePayments.map((value) => { const method = asRecord(value); return { id: stringAt(method, 'id'), name: stringAt(method, 'name'), enabled: method.enabled === true, link: stringAt(method, 'link'), note: stringAt(method, 'note') }; }) : form.cafe.paymentMethods,
        telegramNotifications: asRecord(cafe.notifications).telegram === true, dashboardSoundNotifications: asRecord(cafe.notifications).dashboardSound !== false, smsNotifications: asRecord(cafe.notifications).sms === true,
        brandPrimaryColor: stringAt(cafe, 'brandPrimaryColor') || form.cafe.brandPrimaryColor, brandAccentColor: stringAt(cafe, 'brandAccentColor') || form.cafe.brandAccentColor, brandSurfaceColor: stringAt(cafe, 'brandSurfaceColor') || form.cafe.brandSurfaceColor, brandTextColor: stringAt(cafe, 'brandTextColor') || form.cafe.brandTextColor,
        promoBanners: Array.isArray(cafe.promoBanners) ? cafe.promoBanners.flatMap((value) => { const banner = asRecord(value); const title = stringAt(banner, 'title'); const text = stringAt(banner, 'text'); const imageUrl = stringAt(banner, 'imageUrl'); const link = stringAt(banner, 'link'); return title || text || imageUrl ? [{ title, text, imageUrl, link }] : []; }) : [],
        communityCards: Array.isArray(cafe.communityCards) ? cafe.communityCards.flatMap((value) => { const card = asRecord(value); return stringAt(card, "title") || stringAt(card, "text") ? [{ title: stringAt(card, "title"), text: stringAt(card, "text"), link: stringAt(card, "link") }] : []; }) : [],
        centerLogo: cafe.centerLogo !== false, badgeTemplate: stringAt(cafe, 'badgeTemplate') || 'COFFEE',
      };
    }
    const bakeryExperience = asRecord(valueAt(payload, "bakeryExperience"));
    if (Object.keys(bakeryExperience).length) {
      const bakeryPayments = Array.isArray(bakeryExperience.paymentMethods) ? bakeryExperience.paymentMethods : [];
      form.bakery = { ...form.bakery,
        tagline: stringAt(bakeryExperience, "tagline"), heroImageUrl: stringAt(bakeryExperience, "heroImageUrl"),
        vibeTags: Array.isArray(bakeryExperience.vibeTags) ? bakeryExperience.vibeTags.filter((tag): tag is string => typeof tag === "string") : [],
        hours: stringAt(bakeryExperience, "hours") || form.bakery.hours, isOpen: bakeryExperience.isOpen !== false,
        tableCount: typeof bakeryExperience.tableCount === "number" ? String(bakeryExperience.tableCount) : "", address: stringAt(bakeryExperience, "address"),
        contactPhone: stringAt(asRecord(bakeryExperience.contact), "phone"), contactEmail: stringAt(asRecord(bakeryExperience.contact), "email"),
        socialLinks: Array.isArray(asRecord(bakeryExperience.contact).socialLinks) ? (asRecord(bakeryExperience.contact).socialLinks as BakerySettings["socialLinks"]) : [],
        socialProfiles: asRecord(bakeryExperience.contact).socialProfiles as BakerySettings["socialProfiles"] ?? {},
        socialMainPage: asRecord(bakeryExperience.contact).socialMainPage as BakerySettings["socialMainPage"] ?? {},
        customSocialLinks: Array.isArray(asRecord(bakeryExperience.contact).customSocialLinks) ? (asRecord(bakeryExperience.contact).customSocialLinks as BakerySettings["customSocialLinks"]) : [],
        countryRegion: stringAt(bakeryExperience, "countryRegion") || form.bakery.countryRegion, currency: stringAt(bakeryExperience, "currency") || form.bakery.currency,
        moodFilter: stringAt(bakeryExperience, "moodFilter"), moodFilters: Array.isArray(bakeryExperience.moodFilters) ? bakeryExperience.moodFilters.filter((value): value is string => typeof value === "string") : [],
        wifiEnabled: asRecord(bakeryExperience.wifi).enabled === true, wifiSsid: stringAt(asRecord(bakeryExperience.wifi), "ssid"), wifiPassword: stringAt(asRecord(bakeryExperience.wifi), "password"),
        categoryOrder: Array.isArray(bakeryExperience.categoryOrder) ? bakeryExperience.categoryOrder.filter((name): name is string => typeof name === "string") : form.bakery.categoryOrder,
        sortMode: (["featured", "popular", "price-low", "price-high"].includes(stringAt(bakeryExperience, "sortMode")) ? stringAt(bakeryExperience, "sortMode") : form.bakery.sortMode) as BakerySettings["sortMode"],
        tableOrderingEnabled: asRecord(bakeryExperience.tableOrdering).enabled === true, tableNumberFrom: typeof asRecord(bakeryExperience.tableOrdering).from === "number" ? String(asRecord(bakeryExperience.tableOrdering).from) : "", tableNumberTo: typeof asRecord(bakeryExperience.tableOrdering).to === "number" ? String(asRecord(bakeryExperience.tableOrdering).to) : "",
        pickupEnabled: asRecord(bakeryExperience.service).pickup !== false, takeawayEnabled: asRecord(bakeryExperience.service).takeaway !== false, callBaristaEnabled: asRecord(bakeryExperience.service).callBarista !== false,
        sharedTableEnabled: bakeryExperience.sharedTableEnabled === true,
        baristaStatusEnabled: asRecord(bakeryExperience.barista).enabled === true, baristaStatus: stringAt(asRecord(bakeryExperience.barista), "status") || form.bakery.baristaStatus, baristaNote: stringAt(asRecord(bakeryExperience.barista), "note"),
        paymentRegion: (['GLOBAL','ETHIOPIA','CUSTOM'].includes(stringAt(bakeryExperience, 'paymentRegion')) ? stringAt(bakeryExperience, 'paymentRegion') : form.bakery.paymentRegion) as BakerySettings['paymentRegion'],
        paymentMethods: bakeryPayments.length ? bakeryPayments.map((value) => { const method = asRecord(value); return { id: stringAt(method, 'id'), name: stringAt(method, 'name'), enabled: method.enabled === true, link: stringAt(method, 'link'), note: stringAt(method, 'note') }; }) : form.bakery.paymentMethods,
        telegramNotifications: asRecord(bakeryExperience.notifications).telegram === true, dashboardSoundNotifications: asRecord(bakeryExperience.notifications).dashboardSound !== false, smsNotifications: asRecord(bakeryExperience.notifications).sms === true,
        brandPrimaryColor: stringAt(bakeryExperience, 'brandPrimaryColor') || form.bakery.brandPrimaryColor, brandAccentColor: stringAt(bakeryExperience, 'brandAccentColor') || form.bakery.brandAccentColor, brandSurfaceColor: stringAt(bakeryExperience, 'brandSurfaceColor') || form.bakery.brandSurfaceColor, brandTextColor: stringAt(bakeryExperience, 'brandTextColor') || form.bakery.brandTextColor,
        promoBanners: Array.isArray(bakeryExperience.promoBanners) ? bakeryExperience.promoBanners.flatMap((value) => { const banner = asRecord(value); const title = stringAt(banner, 'title'); const text = stringAt(banner, 'text'); const imageUrl = stringAt(banner, 'imageUrl'); const link = stringAt(banner, 'link'); return title || text || imageUrl ? [{ title, text, imageUrl, link }] : []; }) : [],
        communityCards: Array.isArray(bakeryExperience.communityCards) ? bakeryExperience.communityCards.flatMap((value) => { const card = asRecord(value); return stringAt(card, "title") || stringAt(card, "text") ? [{ title: stringAt(card, "title"), text: stringAt(card, "text"), link: stringAt(card, "link") }] : []; }) : [],
        centerLogo: bakeryExperience.centerLogo !== false, badgeTemplate: stringAt(bakeryExperience, 'badgeTemplate') || 'BAKERY',
        freshBatchNote: stringAt(bakeryExperience, "freshBatchNote"),
        preorderEnabled: asRecord(bakeryExperience.preorder).enabled !== false, preorderLeadHours: stringAt(asRecord(bakeryExperience.preorder), "leadHours") || form.bakery.preorderLeadHours, preorderPhone: stringAt(asRecord(bakeryExperience.preorder), "phone"),
        customCakeEnabled: asRecord(bakeryExperience.customCake).enabled !== false, cakeOrderNote: stringAt(asRecord(bakeryExperience.customCake), "note"),
        deliveryEnabled: asRecord(bakeryExperience.delivery).enabled === true, deliveryNote: stringAt(asRecord(bakeryExperience.delivery), "note"),
      };
    }
    const juiceExperience = asRecord(valueAt(payload, "juiceExperience"));
    if (Object.keys(juiceExperience).length) {
      const juicePayments = Array.isArray(juiceExperience.paymentMethods) ? juiceExperience.paymentMethods : [];
      form.juice = { ...form.juice,
        tagline: stringAt(juiceExperience, "tagline"), heroImageUrl: stringAt(juiceExperience, "heroImageUrl"),
        vibeTags: Array.isArray(juiceExperience.vibeTags) ? juiceExperience.vibeTags.filter((tag): tag is string => typeof tag === "string") : [],
        hours: stringAt(juiceExperience, "hours") || form.juice.hours, isOpen: juiceExperience.isOpen !== false,
        tableCount: typeof juiceExperience.tableCount === "number" ? String(juiceExperience.tableCount) : "", address: stringAt(juiceExperience, "address"),
        contactPhone: stringAt(asRecord(juiceExperience.contact), "phone"), contactEmail: stringAt(asRecord(juiceExperience.contact), "email"),
        socialLinks: Array.isArray(asRecord(juiceExperience.contact).socialLinks) ? (asRecord(juiceExperience.contact).socialLinks as JuiceSettings["socialLinks"]) : [],
        socialProfiles: asRecord(juiceExperience.contact).socialProfiles as JuiceSettings["socialProfiles"] ?? {},
        socialMainPage: asRecord(juiceExperience.contact).socialMainPage as JuiceSettings["socialMainPage"] ?? {},
        customSocialLinks: Array.isArray(asRecord(juiceExperience.contact).customSocialLinks) ? (asRecord(juiceExperience.contact).customSocialLinks as JuiceSettings["customSocialLinks"]) : [],
        countryRegion: stringAt(juiceExperience, "countryRegion") || form.juice.countryRegion, currency: stringAt(juiceExperience, "currency") || form.juice.currency,
        moodFilter: stringAt(juiceExperience, "moodFilter"), moodFilters: Array.isArray(juiceExperience.moodFilters) ? juiceExperience.moodFilters.filter((value): value is string => typeof value === "string") : [],
        wifiEnabled: asRecord(juiceExperience.wifi).enabled === true, wifiSsid: stringAt(asRecord(juiceExperience.wifi), "ssid"), wifiPassword: stringAt(asRecord(juiceExperience.wifi), "password"),
        categoryOrder: Array.isArray(juiceExperience.categoryOrder) ? juiceExperience.categoryOrder.filter((name): name is string => typeof name === "string") : form.juice.categoryOrder,
        sortMode: (["featured", "popular", "price-low", "price-high"].includes(stringAt(juiceExperience, "sortMode")) ? stringAt(juiceExperience, "sortMode") : form.juice.sortMode) as JuiceSettings["sortMode"],
        tableOrderingEnabled: asRecord(juiceExperience.tableOrdering).enabled === true, tableNumberFrom: typeof asRecord(juiceExperience.tableOrdering).from === "number" ? String(asRecord(juiceExperience.tableOrdering).from) : "", tableNumberTo: typeof asRecord(juiceExperience.tableOrdering).to === "number" ? String(asRecord(juiceExperience.tableOrdering).to) : "",
        pickupEnabled: asRecord(juiceExperience.service).pickup !== false, takeawayEnabled: asRecord(juiceExperience.service).takeaway !== false, callBaristaEnabled: asRecord(juiceExperience.service).callBarista !== false,
        sharedTableEnabled: juiceExperience.sharedTableEnabled === true,
        baristaStatusEnabled: asRecord(juiceExperience.barista).enabled === true, baristaStatus: stringAt(asRecord(juiceExperience.barista), "status") || form.juice.baristaStatus, baristaNote: stringAt(asRecord(juiceExperience.barista), "note"),
        paymentRegion: (['GLOBAL','ETHIOPIA','CUSTOM'].includes(stringAt(juiceExperience, 'paymentRegion')) ? stringAt(juiceExperience, 'paymentRegion') : form.juice.paymentRegion) as JuiceSettings['paymentRegion'],
        paymentMethods: juicePayments.length ? juicePayments.map((value) => { const method = asRecord(value); return { id: stringAt(method, 'id'), name: stringAt(method, 'name'), enabled: method.enabled === true, link: stringAt(method, 'link'), note: stringAt(method, 'note') }; }) : form.juice.paymentMethods,
        telegramNotifications: asRecord(juiceExperience.notifications).telegram === true, dashboardSoundNotifications: asRecord(juiceExperience.notifications).dashboardSound !== false, smsNotifications: asRecord(juiceExperience.notifications).sms === true,
        brandPrimaryColor: stringAt(juiceExperience, 'brandPrimaryColor') || form.juice.brandPrimaryColor, brandAccentColor: stringAt(juiceExperience, 'brandAccentColor') || form.juice.brandAccentColor, brandSurfaceColor: stringAt(juiceExperience, 'brandSurfaceColor') || form.juice.brandSurfaceColor, brandTextColor: stringAt(juiceExperience, 'brandTextColor') || form.juice.brandTextColor,
        promoBanners: Array.isArray(juiceExperience.promoBanners) ? juiceExperience.promoBanners.flatMap((value) => { const banner = asRecord(value); const title = stringAt(banner, 'title'); const text = stringAt(banner, 'text'); const imageUrl = stringAt(banner, 'imageUrl'); const link = stringAt(banner, 'link'); return title || text || imageUrl ? [{ title, text, imageUrl, link }] : []; }) : [],
        communityCards: Array.isArray(juiceExperience.communityCards) ? juiceExperience.communityCards.flatMap((value) => { const card = asRecord(value); return stringAt(card, "title") || stringAt(card, "text") ? [{ title: stringAt(card, "title"), text: stringAt(card, "text"), link: stringAt(card, "link") }] : []; }) : [],
        centerLogo: juiceExperience.centerLogo !== false, badgeTemplate: stringAt(juiceExperience, 'badgeTemplate') || 'JUICE',
        freshSqueezeNote: stringAt(juiceExperience, "freshSqueezeNote"),
        subscriptionEnabled: asRecord(juiceExperience.subscription).enabled === true, subscriptionNote: stringAt(asRecord(juiceExperience.subscription), "note"),
        detoxProgramEnabled: asRecord(juiceExperience.detox).enabled === true, detoxNote: stringAt(asRecord(juiceExperience.detox), "note"),
        deliveryEnabled: asRecord(juiceExperience.delivery).enabled !== false, deliveryNote: stringAt(asRecord(juiceExperience.delivery), "note")
      };
    }
    const loungeExperience = asRecord(valueAt(payload, "loungeExperience"));
    if (Object.keys(loungeExperience).length) {
      const loungePayments = Array.isArray(loungeExperience.paymentMethods) ? loungeExperience.paymentMethods : [];
      form.lounge = { ...form.lounge,
        tagline: stringAt(loungeExperience, "tagline"), heroImageUrl: stringAt(loungeExperience, "heroImageUrl"),
        vibeTags: Array.isArray(loungeExperience.vibeTags) ? loungeExperience.vibeTags.filter((tag): tag is string => typeof tag === "string") : [],
        hours: stringAt(loungeExperience, "hours") || form.lounge.hours, isOpen: loungeExperience.isOpen !== false,
        tableCount: typeof loungeExperience.tableCount === "number" ? String(loungeExperience.tableCount) : "", address: stringAt(loungeExperience, "address"),
        contactPhone: stringAt(asRecord(loungeExperience.contact), "phone"), contactEmail: stringAt(asRecord(loungeExperience.contact), "email"),
        socialLinks: Array.isArray(asRecord(loungeExperience.contact).socialLinks) ? (asRecord(loungeExperience.contact).socialLinks as LoungeSettings["socialLinks"]) : [],
        socialProfiles: asRecord(loungeExperience.contact).socialProfiles as LoungeSettings["socialProfiles"] ?? {},
        socialMainPage: asRecord(loungeExperience.contact).socialMainPage as LoungeSettings["socialMainPage"] ?? {},
        customSocialLinks: Array.isArray(asRecord(loungeExperience.contact).customSocialLinks) ? (asRecord(loungeExperience.contact).customSocialLinks as LoungeSettings["customSocialLinks"]) : [],
        countryRegion: stringAt(loungeExperience, "countryRegion") || form.lounge.countryRegion, currency: stringAt(loungeExperience, "currency") || form.lounge.currency,
        moodFilter: stringAt(loungeExperience, "moodFilter"), moodFilters: Array.isArray(loungeExperience.moodFilters) ? loungeExperience.moodFilters.filter((value): value is string => typeof value === "string") : [],
        wifiEnabled: asRecord(loungeExperience.wifi).enabled === true, wifiSsid: stringAt(asRecord(loungeExperience.wifi), "ssid"), wifiPassword: stringAt(asRecord(loungeExperience.wifi), "password"),
        categoryOrder: Array.isArray(loungeExperience.categoryOrder) ? loungeExperience.categoryOrder.filter((name): name is string => typeof name === "string") : form.lounge.categoryOrder,
        sortMode: (["featured", "popular", "price-low", "price-high"].includes(stringAt(loungeExperience, "sortMode")) ? stringAt(loungeExperience, "sortMode") : form.lounge.sortMode) as LoungeSettings["sortMode"],
        tableOrderingEnabled: asRecord(loungeExperience.tableOrdering).enabled === true, tableNumberFrom: typeof asRecord(loungeExperience.tableOrdering).from === "number" ? String(asRecord(loungeExperience.tableOrdering).from) : "", tableNumberTo: typeof asRecord(loungeExperience.tableOrdering).to === "number" ? String(asRecord(loungeExperience.tableOrdering).to) : "",
        pickupEnabled: asRecord(loungeExperience.service).pickup !== false, takeawayEnabled: asRecord(loungeExperience.service).takeaway !== false, callBaristaEnabled: asRecord(loungeExperience.service).callBarista !== false,
        sharedTableEnabled: loungeExperience.sharedTableEnabled === true,
        baristaStatusEnabled: asRecord(loungeExperience.barista).enabled === true, baristaStatus: stringAt(asRecord(loungeExperience.barista), "status") || form.lounge.baristaStatus, baristaNote: stringAt(asRecord(loungeExperience.barista), "note"),
        paymentRegion: (['GLOBAL','ETHIOPIA','CUSTOM'].includes(stringAt(loungeExperience, 'paymentRegion')) ? stringAt(loungeExperience, 'paymentRegion') : form.lounge.paymentRegion) as LoungeSettings['paymentRegion'],
        paymentMethods: loungePayments.length ? loungePayments.map((value) => { const method = asRecord(value); return { id: stringAt(method, 'id'), name: stringAt(method, 'name'), enabled: method.enabled === true, link: stringAt(method, 'link'), note: stringAt(method, 'note') }; }) : form.lounge.paymentMethods,
        telegramNotifications: asRecord(loungeExperience.notifications).telegram === true, dashboardSoundNotifications: asRecord(loungeExperience.notifications).dashboardSound !== false, smsNotifications: asRecord(loungeExperience.notifications).sms === true,
        brandPrimaryColor: stringAt(loungeExperience, 'brandPrimaryColor') || form.lounge.brandPrimaryColor, brandAccentColor: stringAt(loungeExperience, 'brandAccentColor') || form.lounge.brandAccentColor, brandSurfaceColor: stringAt(loungeExperience, 'brandSurfaceColor') || form.lounge.brandSurfaceColor, brandTextColor: stringAt(loungeExperience, 'brandTextColor') || form.lounge.brandTextColor,
        promoBanners: Array.isArray(loungeExperience.promoBanners) ? loungeExperience.promoBanners.flatMap((value) => { const banner = asRecord(value); const title = stringAt(banner, 'title'); const text = stringAt(banner, 'text'); const imageUrl = stringAt(banner, 'imageUrl'); const link = stringAt(banner, 'link'); return title || text || imageUrl ? [{ title, text, imageUrl, link }] : []; }) : [],
        communityCards: Array.isArray(loungeExperience.communityCards) ? loungeExperience.communityCards.flatMap((value) => { const card = asRecord(value); return stringAt(card, "title") || stringAt(card, "text") ? [{ title: stringAt(card, "title"), text: stringAt(card, "text"), link: stringAt(card, "link") }] : []; }) : [],
        centerLogo: loungeExperience.centerLogo !== false, badgeTemplate: stringAt(loungeExperience, 'badgeTemplate') || 'LOUNGE',
        happyHourEnabled: asRecord(loungeExperience.happyHour).enabled !== false, happyHourNote: stringAt(asRecord(loungeExperience.happyHour), "note"),
        liveMusicNote: stringAt(loungeExperience, "liveMusicNote"),
        bottleServiceEnabled: asRecord(loungeExperience.bottleService).enabled === true, bottleServiceNote: stringAt(asRecord(loungeExperience.bottleService), "note"),
        ageNote: stringAt(loungeExperience, "ageNote")
      };
    }
    const cateringExperience = asRecord(valueAt(payload, "cateringExperience"));
    if (Object.keys(cateringExperience).length) {
      const cateringPayments = Array.isArray(cateringExperience.paymentMethods) ? cateringExperience.paymentMethods : [];
      form.catering = { ...form.catering,
        tagline: stringAt(cateringExperience, "tagline"), heroImageUrl: stringAt(cateringExperience, "heroImageUrl"),
        vibeTags: Array.isArray(cateringExperience.vibeTags) ? cateringExperience.vibeTags.filter((tag): tag is string => typeof tag === "string") : [],
        hours: stringAt(cateringExperience, "hours") || form.catering.hours, isOpen: cateringExperience.isOpen !== false,
        tableCount: typeof cateringExperience.tableCount === "number" ? String(cateringExperience.tableCount) : "", address: stringAt(cateringExperience, "address"),
        contactPhone: stringAt(asRecord(cateringExperience.contact), "phone"), contactEmail: stringAt(asRecord(cateringExperience.contact), "email"),
        socialLinks: Array.isArray(asRecord(cateringExperience.contact).socialLinks) ? (asRecord(cateringExperience.contact).socialLinks as CateringSettings["socialLinks"]) : [],
        socialProfiles: asRecord(cateringExperience.contact).socialProfiles as CateringSettings["socialProfiles"] ?? {},
        socialMainPage: asRecord(cateringExperience.contact).socialMainPage as CateringSettings["socialMainPage"] ?? {},
        customSocialLinks: Array.isArray(asRecord(cateringExperience.contact).customSocialLinks) ? (asRecord(cateringExperience.contact).customSocialLinks as CateringSettings["customSocialLinks"]) : [],
        countryRegion: stringAt(cateringExperience, "countryRegion") || form.catering.countryRegion, currency: stringAt(cateringExperience, "currency") || form.catering.currency,
        moodFilter: stringAt(cateringExperience, "moodFilter"), moodFilters: Array.isArray(cateringExperience.moodFilters) ? cateringExperience.moodFilters.filter((value): value is string => typeof value === "string") : [],
        wifiEnabled: asRecord(cateringExperience.wifi).enabled === true, wifiSsid: stringAt(asRecord(cateringExperience.wifi), "ssid"), wifiPassword: stringAt(asRecord(cateringExperience.wifi), "password"),
        categoryOrder: Array.isArray(cateringExperience.categoryOrder) ? cateringExperience.categoryOrder.filter((name): name is string => typeof name === "string") : form.catering.categoryOrder,
        sortMode: (["featured", "popular", "price-low", "price-high"].includes(stringAt(cateringExperience, "sortMode")) ? stringAt(cateringExperience, "sortMode") : form.catering.sortMode) as CateringSettings["sortMode"],
        tableOrderingEnabled: asRecord(cateringExperience.tableOrdering).enabled === true, tableNumberFrom: typeof asRecord(cateringExperience.tableOrdering).from === "number" ? String(asRecord(cateringExperience.tableOrdering).from) : "", tableNumberTo: typeof asRecord(cateringExperience.tableOrdering).to === "number" ? String(asRecord(cateringExperience.tableOrdering).to) : "",
        pickupEnabled: asRecord(cateringExperience.service).pickup !== false, takeawayEnabled: asRecord(cateringExperience.service).takeaway !== false, callBaristaEnabled: asRecord(cateringExperience.service).callBarista !== false,
        sharedTableEnabled: cateringExperience.sharedTableEnabled === true,
        baristaStatusEnabled: asRecord(cateringExperience.barista).enabled === true, baristaStatus: stringAt(asRecord(cateringExperience.barista), "status") || form.catering.baristaStatus, baristaNote: stringAt(asRecord(cateringExperience.barista), "note"),
        paymentRegion: (['GLOBAL','ETHIOPIA','CUSTOM'].includes(stringAt(cateringExperience, 'paymentRegion')) ? stringAt(cateringExperience, 'paymentRegion') : form.catering.paymentRegion) as CateringSettings['paymentRegion'],
        paymentMethods: cateringPayments.length ? cateringPayments.map((value) => { const method = asRecord(value); return { id: stringAt(method, 'id'), name: stringAt(method, 'name'), enabled: method.enabled === true, link: stringAt(method, 'link'), note: stringAt(method, 'note') }; }) : form.catering.paymentMethods,
        telegramNotifications: asRecord(cateringExperience.notifications).telegram === true, dashboardSoundNotifications: asRecord(cateringExperience.notifications).dashboardSound !== false, smsNotifications: asRecord(cateringExperience.notifications).sms === true,
        brandPrimaryColor: stringAt(cateringExperience, 'brandPrimaryColor') || form.catering.brandPrimaryColor, brandAccentColor: stringAt(cateringExperience, 'brandAccentColor') || form.catering.brandAccentColor, brandSurfaceColor: stringAt(cateringExperience, 'brandSurfaceColor') || form.catering.brandSurfaceColor, brandTextColor: stringAt(cateringExperience, 'brandTextColor') || form.catering.brandTextColor,
        promoBanners: Array.isArray(cateringExperience.promoBanners) ? cateringExperience.promoBanners.flatMap((value) => { const banner = asRecord(value); const title = stringAt(banner, 'title'); const text = stringAt(banner, 'text'); const imageUrl = stringAt(banner, 'imageUrl'); const link = stringAt(banner, 'link'); return title || text || imageUrl ? [{ title, text, imageUrl, link }] : []; }) : [],
        communityCards: Array.isArray(cateringExperience.communityCards) ? cateringExperience.communityCards.flatMap((value) => { const card = asRecord(value); return stringAt(card, "title") || stringAt(card, "text") ? [{ title: stringAt(card, "title"), text: stringAt(card, "text"), link: stringAt(card, "link") }] : []; }) : [],
        centerLogo: cateringExperience.centerLogo !== false, badgeTemplate: stringAt(cateringExperience, 'badgeTemplate') || 'CATERING',
        bookingNote: stringAt(cateringExperience, "bookingNote"), bookingPhone: stringAt(cateringExperience, "bookingPhone"),
        minGuests: stringAt(cateringExperience, "minGuests"), maxGuests: stringAt(cateringExperience, "maxGuests"),
        tastingEnabled: asRecord(cateringExperience.tasting).enabled !== false, tastingNote: stringAt(asRecord(cateringExperience.tasting), "note"),
        equipmentRentalEnabled: asRecord(cateringExperience.rental).enabled === true, rentalNote: stringAt(asRecord(cateringExperience.rental), "note"),
        serviceAreaNote: stringAt(cateringExperience, "serviceAreaNote")
      };
    }
    for (const sectorId of Object.keys(remainingSectorExperienceKeys) as RemainingSectorId[]) {
      const exp = asRecord(valueAt(payload, remainingSectorExperienceKeys[sectorId]));
      if (!Object.keys(exp).length) continue;
      const key = remainingSectorSettingsKeys[sectorId];
      const fallback = (form as unknown as Record<string, SectorSettings>)[key] ?? emptySectorSettings(sectorId);
      (form as unknown as Record<string, SectorSettings>)[key] = sectorSettingsFromExperience(exp, fallback, sectorId);
    }
    const fastFoodExperience = asRecord(valueAt(payload, "fastFoodExperience"));
    if (Object.keys(fastFoodExperience).length) {
      const fastFoodPayments = Array.isArray(fastFoodExperience.paymentMethods) ? fastFoodExperience.paymentMethods : [];
      form.fastfood = { ...form.fastfood,
        tagline: stringAt(fastFoodExperience, "tagline"), heroImageUrl: stringAt(fastFoodExperience, "heroImageUrl"),
        vibeTags: Array.isArray(fastFoodExperience.vibeTags) ? fastFoodExperience.vibeTags.filter((tag): tag is string => typeof tag === "string") : [],
        hours: stringAt(fastFoodExperience, "hours") || form.fastfood.hours, isOpen: fastFoodExperience.isOpen !== false,
        tableCount: typeof fastFoodExperience.tableCount === "number" ? String(fastFoodExperience.tableCount) : "", address: stringAt(fastFoodExperience, "address"),
        contactPhone: stringAt(asRecord(fastFoodExperience.contact), "phone"), contactEmail: stringAt(asRecord(fastFoodExperience.contact), "email"),
        socialLinks: Array.isArray(asRecord(fastFoodExperience.contact).socialLinks) ? (asRecord(fastFoodExperience.contact).socialLinks as FastFoodSettings["socialLinks"]) : [],
        socialProfiles: asRecord(fastFoodExperience.contact).socialProfiles as FastFoodSettings["socialProfiles"] ?? {},
        socialMainPage: asRecord(fastFoodExperience.contact).socialMainPage as FastFoodSettings["socialMainPage"] ?? {},
        customSocialLinks: Array.isArray(asRecord(fastFoodExperience.contact).customSocialLinks) ? (asRecord(fastFoodExperience.contact).customSocialLinks as FastFoodSettings["customSocialLinks"]) : [],
        countryRegion: stringAt(fastFoodExperience, "countryRegion") || form.fastfood.countryRegion, currency: stringAt(fastFoodExperience, "currency") || form.fastfood.currency,
        moodFilter: stringAt(fastFoodExperience, "moodFilter"), moodFilters: Array.isArray(fastFoodExperience.moodFilters) ? fastFoodExperience.moodFilters.filter((value): value is string => typeof value === "string") : [],
        wifiEnabled: asRecord(fastFoodExperience.wifi).enabled === true, wifiSsid: stringAt(asRecord(fastFoodExperience.wifi), "ssid"), wifiPassword: stringAt(asRecord(fastFoodExperience.wifi), "password"),
        categoryOrder: Array.isArray(fastFoodExperience.categoryOrder) ? fastFoodExperience.categoryOrder.filter((name): name is string => typeof name === "string") : form.fastfood.categoryOrder,
        sortMode: (["featured", "popular", "price-low", "price-high"].includes(stringAt(fastFoodExperience, "sortMode")) ? stringAt(fastFoodExperience, "sortMode") : form.fastfood.sortMode) as FastFoodSettings["sortMode"],
        tableOrderingEnabled: asRecord(fastFoodExperience.tableOrdering).enabled === true, tableNumberFrom: typeof asRecord(fastFoodExperience.tableOrdering).from === "number" ? String(asRecord(fastFoodExperience.tableOrdering).from) : "", tableNumberTo: typeof asRecord(fastFoodExperience.tableOrdering).to === "number" ? String(asRecord(fastFoodExperience.tableOrdering).to) : "",
        pickupEnabled: asRecord(fastFoodExperience.service).pickup !== false, takeawayEnabled: asRecord(fastFoodExperience.service).takeaway !== false, callBaristaEnabled: asRecord(fastFoodExperience.service).callBarista !== false,
        sharedTableEnabled: fastFoodExperience.sharedTableEnabled === true,
        baristaStatusEnabled: asRecord(fastFoodExperience.barista).enabled === true, baristaStatus: stringAt(asRecord(fastFoodExperience.barista), "status") || form.fastfood.baristaStatus, baristaNote: stringAt(asRecord(fastFoodExperience.barista), "note"),
        paymentRegion: (['GLOBAL','ETHIOPIA','CUSTOM'].includes(stringAt(fastFoodExperience, 'paymentRegion')) ? stringAt(fastFoodExperience, 'paymentRegion') : form.fastfood.paymentRegion) as FastFoodSettings['paymentRegion'],
        paymentMethods: fastFoodPayments.length ? fastFoodPayments.map((value) => { const method = asRecord(value); return { id: stringAt(method, 'id'), name: stringAt(method, 'name'), enabled: method.enabled === true, link: stringAt(method, 'link'), note: stringAt(method, 'note') }; }) : form.fastfood.paymentMethods,
        telegramNotifications: asRecord(fastFoodExperience.notifications).telegram === true, dashboardSoundNotifications: asRecord(fastFoodExperience.notifications).dashboardSound !== false, smsNotifications: asRecord(fastFoodExperience.notifications).sms === true,
        brandPrimaryColor: stringAt(fastFoodExperience, 'brandPrimaryColor') || form.fastfood.brandPrimaryColor, brandAccentColor: stringAt(fastFoodExperience, 'brandAccentColor') || form.fastfood.brandAccentColor, brandSurfaceColor: stringAt(fastFoodExperience, 'brandSurfaceColor') || form.fastfood.brandSurfaceColor, brandTextColor: stringAt(fastFoodExperience, 'brandTextColor') || form.fastfood.brandTextColor,
        promoBanners: Array.isArray(fastFoodExperience.promoBanners) ? fastFoodExperience.promoBanners.flatMap((value) => { const banner = asRecord(value); const title = stringAt(banner, 'title'); const text = stringAt(banner, 'text'); const imageUrl = stringAt(banner, 'imageUrl'); const link = stringAt(banner, 'link'); return title || text || imageUrl ? [{ title, text, imageUrl, link }] : []; }) : [],
        communityCards: Array.isArray(fastFoodExperience.communityCards) ? fastFoodExperience.communityCards.flatMap((value) => { const card = asRecord(value); return stringAt(card, "title") || stringAt(card, "text") ? [{ title: stringAt(card, "title"), text: stringAt(card, "text"), link: stringAt(card, "link") }] : []; }) : [],
        centerLogo: fastFoodExperience.centerLogo !== false, badgeTemplate: stringAt(fastFoodExperience, 'badgeTemplate') || 'FASTFOOD',
        pickupWindowNote: stringAt(fastFoodExperience, "pickupWindowNote"),
        deliveryEnabled: asRecord(fastFoodExperience.delivery).enabled !== false, deliveryAreaNote: stringAt(asRecord(fastFoodExperience.delivery), "areaNote"),
        comboDealsEnabled: asRecord(fastFoodExperience.combos).enabled !== false, comboNote: stringAt(asRecord(fastFoodExperience.combos), "note"),
        driveThruEnabled: fastFoodExperience.driveThruEnabled === true,
      };
    }
    const restaurant = asRecord(valueAt(payload, "restaurantExperience"));
    const restaurantPayments = Array.isArray(restaurant.paymentMethods) ? restaurant.paymentMethods : [];
    form.restaurant = {
      ...form.restaurant,
      tagline: stringAt(restaurant, "tagline"),
      heroImageUrl: stringAt(restaurant, "heroImageUrl"),
      cuisineTags: Array.isArray(restaurant.cuisineTags) ? restaurant.cuisineTags.filter((tag): tag is string => typeof tag === "string") : [],
      styleTags: Array.isArray(restaurant.styleTags) ? restaurant.styleTags.filter((tag): tag is string => typeof tag === "string") : [],
      serviceMode: (["SIGNATURE", "BISTRO", "COUNTER"].includes(stringAt(restaurant, "serviceMode")) ? stringAt(restaurant, "serviceMode") : form.restaurant.serviceMode) as RestaurantSettings["serviceMode"],
      hours: stringAt(restaurant, "hours") || form.restaurant.hours,
      isOpen: restaurant.isOpen !== false,
      dressCodeNote: stringAt(restaurant, "dressCodeNote"),
      tableCount: typeof restaurant.tableCount === "number" ? String(restaurant.tableCount) : "",
      address: stringAt(restaurant, "address"),
      contactPhone: stringAt(asRecord(restaurant.contact), "phone") || stringAt(asRecord(restaurant.reservations), "phone"),
      contactEmail: stringAt(asRecord(restaurant.contact), "email"),
      // Backward compatible: saved payloads may carry ready socialProfiles (handle map) and/or
      // customSocialLinks, or only the legacy flat socialLinks array. Preset links are folded
      // back into handles; anything else stays as a custom link.
      socialProfiles: (() => {
        const profiles = emptyVCardSocialProfiles();
        const saved = asRecord(asRecord(restaurant.contact).socialProfiles);
        for (const preset of vCardSocialPresets) {
          const raw = stringAt(saved, preset);
          if (raw.trim()) profiles[preset] = vCardSocialInputFromUrl(preset, raw);
        }
        if (Array.isArray(asRecord(restaurant.contact).socialLinks)) {
          for (const value of asRecord(restaurant.contact).socialLinks as unknown[]) {
            const link = asRecord(value);
            const platform = stringAt(link, "platform");
            const url = stringAt(link, "url");
            const preset = vCardSocialPresetForPlatform(platform);
            if (preset && url && !profiles[preset]) profiles[preset] = vCardSocialInputFromUrl(preset, url);
          }
        }
        return profiles;
      })(),
      socialMainPage: (() => {
        const saved = asRecord(asRecord(restaurant.contact).socialMainPage);
        return Object.fromEntries(vCardSocialPresets.map((preset) => [preset, saved[preset] === true])) as RestaurantSettings["socialMainPage"];
      })(),
      customSocialLinks: (() => {
        const custom = Array.isArray(asRecord(restaurant.contact).customSocialLinks)
          ? (asRecord(restaurant.contact).customSocialLinks as unknown[]).flatMap((value) => { const link = asRecord(value); const platform = stringAt(link, "platform"); const label = stringAt(link, "label"); const url = stringAt(link, "url"); return platform && label && url ? [{ platform, label, url }] : []; })
          : [];
        const presetKeys = new Set<string>();
        const savedProfiles = asRecord(asRecord(restaurant.contact).socialProfiles);
        for (const preset of vCardSocialPresets) if (stringAt(savedProfiles, preset).trim()) presetKeys.add(preset);
        const legacy = Array.isArray(asRecord(restaurant.contact).socialLinks)
          ? (asRecord(restaurant.contact).socialLinks as unknown[]).flatMap((value) => {
              const link = asRecord(value);
              const platform = stringAt(link, "platform");
              const label = stringAt(link, "label");
              const url = stringAt(link, "url");
              if (!platform || !label || !url) return [];
              const preset = vCardSocialPresetForPlatform(platform);
              // Legacy rows that map to a preset already captured above are not duplicated as custom links.
              if (preset && presetKeys.has(preset)) return [];
              if (preset && !custom.length && !presetKeys.has(preset)) return [];
              return [{ platform, label, url }];
            })
          : [];
        return [...custom, ...legacy];
      })(),
      socialLinks: [],
      brandPresetId: stringAt(restaurant, "brandPresetId") || form.restaurant.brandPresetId || "custom",
      brandPrimaryColor: stringAt(restaurant, "brandPrimaryColor") || form.branding.accentColor || "#14532D",
      brandAccentColor: stringAt(restaurant, "brandAccentColor") || form.restaurant.brandAccentColor || "#D97706",
      brandSurfaceColor: stringAt(restaurant, "brandSurfaceColor") || form.restaurant.brandSurfaceColor || "#FBF7EE",
      brandTextColor: stringAt(restaurant, "brandTextColor") || form.restaurant.brandTextColor || "#292524",
      promoBanners: Array.isArray(restaurant.promoBanners) ? restaurant.promoBanners.flatMap((value) => { const banner = asRecord(value); const title = stringAt(banner, "title"); const text = stringAt(banner, "text"); const imageUrl = stringAt(banner, "imageUrl"); const link = stringAt(banner, "link"); return title || text || imageUrl ? [{ title, text, imageUrl, link }] : []; }) : [],
      categoryOrder: Array.isArray(restaurant.categoryOrder) ? restaurant.categoryOrder.filter((name): name is string => typeof name === "string") : form.restaurant.categoryOrder,
      reservationsEnabled: asRecord(restaurant.reservations).enabled === true,
      reservationUrl: stringAt(asRecord(restaurant.reservations), "url"),
      conciergePhone: stringAt(asRecord(restaurant.reservations), "phone"),
      reservationNote: stringAt(asRecord(restaurant.reservations), "note"),
      tableOrderingEnabled: asRecord(restaurant.tableOrdering).enabled === true,
      tableNumberFrom: typeof asRecord(restaurant.tableOrdering).from === "number" ? String(asRecord(restaurant.tableOrdering).from) : "1",
      tableNumberTo: typeof asRecord(restaurant.tableOrdering).to === "number" ? String(asRecord(restaurant.tableOrdering).to) : "24",
      paymentRegion: (["GLOBAL", "ETHIOPIA", "CUSTOM"].includes(stringAt(restaurant, "paymentRegion")) ? stringAt(restaurant, "paymentRegion") : form.restaurant.paymentRegion) as RestaurantSettings["paymentRegion"],
      paymentMethods: restaurantPayments.length ? restaurantPayments.map((value) => { const method = asRecord(value); return { id: stringAt(method, "id"), name: stringAt(method, "name"), enabled: method.enabled === true, link: stringAt(method, "link"), note: stringAt(method, "note") }; }) : form.restaurant.paymentMethods,
      telegramNotifications: asRecord(restaurant.notifications).telegram === true,
      dashboardSoundNotifications: asRecord(restaurant.notifications).dashboardSound !== false,
      smsNotifications: asRecord(restaurant.notifications).sms === true,
      centerLogo: restaurant.centerLogo !== false,
      badgeTemplate: stringAt(restaurant, "badgeTemplate") || "DINING",
    };
    const checkout = asRecord(valueAt(payload, "telebirrCheckout"));
    form.telebirr = {
      merchantName: stringAt(checkout, "merchantName"),
      merchantCode: stringAt(checkout, "merchantCode"),
      checkoutUrl: stringAt(checkout, "checkoutUrl"),
      metadata: recordToPairs(checkout["metadata"]),
    };
  } else if (destinationType === "TOURISM_AUDIO") {
    form.purpose = "TOURISM_AUDIO";
    const links = asRecord(valueAt(payload, "audioLinks"));
    const transcripts = asRecord(valueAt(payload, "transcripts"));
    const gps = asRecord(valueAt(payload, "gps"));
    form.audioLinks = localeStringsFrom(links);
    form.transcripts = localeStringsFrom(transcripts);
    form.tourismSummary = stringAt(payload, "summary");
    form.gps = {
      latitude: typeof gps["latitude"] === "number" ? String(gps["latitude"]) : "",
      longitude: typeof gps["longitude"] === "number" ? String(gps["longitude"]) : "",
      altitudeMeters: typeof gps["altitudeMeters"] === "number" ? String(gps["altitudeMeters"]) : "",
    };
    form.historicalMedia = Array.isArray(valueAt(payload, "historicalMedia"))
      ? (valueAt(payload, "historicalMedia") as unknown[]).map((value) => {
          const item = asRecord(value);
          return {
            kind: mediaKind(item["kind"]),
            url: stringAt(item, "url"),
            title: stringAt(item, "title"),
            caption: stringAt(item, "caption"),
            assetId: stringAt(item, "assetId"),
          };
        })
      : [];
  } else if (destinationType === "PDF") {
    form.purpose = "PDF";
    const fileSize = payload["fileSizeBytes"];
    form.pdf = {
      fileUrl: stringAt(payload, "fileUrl"),
      fileName: stringAt(payload, "fileName"),
      assetId: stringAt(payload, "assetId"),
      fileSizeBytes: typeof fileSize === "number" ? String(fileSize) : "",
      hostedAssetMetadata: recordToPairs(payload["hostedAssetMetadata"]),
    };
  } else if (destinationType === "URL") {
    form.purpose = "LOCAL_PAYMENTS";
    form.paymentUrl = stringAt(payload, "url");
    const qrLogoPlacement = stringAt(payload, "qrLogoPlacement");
    const qrFrame = stringAt(payload, "qrFrame");
    const qrDots = stringAt(payload, "qrDots");
    form.profile = {
      ...form.profile,
      qrPageBackground: stringAt(payload, "qrPageBackground") || form.profile.qrPageBackground,
      qrEyeColor: stringAt(payload, "qrEyeColor") || form.profile.qrEyeColor,
      qrFrame: (["none", "square", "rounded", "badge", "circle", "brand"].includes(qrFrame) ? qrFrame : form.profile.qrFrame) as WizardForm["profile"]["qrFrame"],
      qrDots: (["square", "round", "circle", "diamond", "heart", "line"].includes(qrDots) ? qrDots : form.profile.qrDots) as WizardForm["profile"]["qrDots"],
      qrLogoPlacement: (qrLogoPlacement === "none" || qrLogoPlacement === "center" || qrLogoPlacement === "above" ? qrLogoPlacement : form.profile.qrLogoPlacement),
    };
  }

  return normalizeWizardForm(form);
}

function optional(value: string): string | undefined {
  return value.trim() || undefined;
}

function hexOrUndefined(value: unknown): string | undefined {
  return typeof value === "string" && /^#[\da-f]{6}$/i.test(value.trim()) ? value.trim().toUpperCase() : undefined;
}

function optionalWebUrl(value: string): string | undefined {
  return optional(value);
}

function isSafeLogoUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("/manus-storage/")) {
    const key = value.slice("/manus-storage/".length);
    return Boolean(key) && /^[A-Za-z0-9._/-]+$/.test(key) && !key.includes("..") && !key.includes("//") && !key.endsWith("/");
  }
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

function isValidVCardImageUrl(value: string): boolean {
  if (value.startsWith("/manus-storage/")) {
    const key = value.slice("/manus-storage/".length);
    return Boolean(key) && /^[A-Za-z0-9._/-]+$/.test(key) && !key.includes("..") && !key.includes("//") && !key.endsWith("/");
  }
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password;
  } catch {
    return false;
  }
}

function pairsToRecord(pairs: KeyValue[]): Record<string, string> | undefined {
  const entries = pairs.flatMap(({ key, value }) => key.trim() && value.trim() ? [[key.trim(), value.trim()] as const] : []);
  return entries.length ? Object.fromEntries(entries) : undefined;
}

export type WizardValidationError = { key: MessageKey; field: string };

function findWizardValidationError(form: WizardForm): { key: MessageKey } | null {
  if (!form.purpose) return { key: "validation.choosePurpose" };
  if (!form.title.trim()) return { key: "validation.titleRequired" };
  if (form.branding.brandName.trim().length > 120) return { key: "validation.brandNameTooLong" };
  if (!/^#[\da-f]{6}$/i.test(form.branding.accentColor)) return { key: "validation.invalidAccent" };
  if (form.purpose === "VCARD") {
    if (colorContrastRatio(form.branding.qrForeground, form.profile.qrPageBackground) < 4.5 || colorContrastRatio(form.profile.qrEyeColor, form.profile.qrPageBackground) < 4.5) return { key: "validation.qrContrast" };
  } else if (!isScanSafeQrForeground(form.branding.qrForeground) || !isScanSafeQrForeground(form.profile.qrEyeColor)) {
    return { key: "validation.qrContrast" };
  }
  if (!isSafeLogoUrl(form.branding.logoUrl.trim())) return { key: "validation.logoUrl" };

  if (form.purpose === "SECTOR_PROFILE") {
    if (!form.profile.firstName.trim() || !form.profile.lastName.trim()) return { key: "validation.profileNameRequired" };
    if (!form.profile.role.trim()) return { key: "validation.profileRoleRequired" };
    if (form.profile.sector === "OTHER" && !form.profile.customSectorName.trim()) return { key: "validation.customSectorRequired" };
    if (form.profile.email.trim() && !/^\S+@\S+\.\S+$/.test(form.profile.email.trim())) return { key: "validation.email" };
    if (form.profile.website.trim() && !/^https?:\/\//i.test(form.profile.website.trim())) return { key: "validation.profileWebsite" };
    if (form.profile.mapUrl.trim() && !/^https?:\/\//i.test(form.profile.mapUrl.trim())) return { key: "validation.profileMapUrl" };
    if (form.profile.socialLinks.some((link) => link.url.trim() && !/^https?:\/\//i.test(link.url.trim()))) return { key: "validation.profileSocialUrl" };
    if (form.profile.announcements.some((item) => item.link?.trim() && !/^https?:\/\//i.test(item.link.trim()))) return { key: "validation.profileWebsite" };
    if (form.profile.announcements.some((item) => item.mediaUrl?.trim() && !/^https?:\/\//i.test(item.mediaUrl.trim()))) return { key: "validation.profileFileUrl" };
    if (form.profile.announcements.some((item) => item.type && item.type !== "text" && (item.text.trim() || item.badge?.trim() || item.link?.trim()) && !item.mediaUrl?.trim())) return { key: "validation.profileFileUrl" };
    if (form.profile.projects.some((project) => [project.url, project.imageUrl].some((url) => url.trim() && !/^https?:\/\//i.test(url.trim())))) return { key: "validation.profileProjectUrl" };
    if (form.profile.projects.some((project) => project.steps.some((step) => step.imageUrl.trim() && !/^https?:\/\//i.test(step.imageUrl.trim())))) return { key: "validation.profileProjectUrl" };
    if (form.profile.products.some((item) => (item.imageUrl.trim() && !/^https?:\/\//i.test(item.imageUrl.trim())) || (item.price.trim() && (!Number.isFinite(Number(item.price)) || Number(item.price) < 0)) || item.variants.some((variant) => variant.imageUrl.trim() && !/^https?:\/\//i.test(variant.imageUrl.trim())))) return { key: "validation.profileProjectUrl" };
    if (form.profile.services.some((item) => (item.imageUrl.trim() && !/^https?:\/\//i.test(item.imageUrl.trim())) || (item.price.trim() && (!Number.isFinite(Number(item.price)) || Number(item.price) < 0)))) return { key: "validation.profileProjectUrl" };
    if (form.profile.credentials.some((credential) => !/^https?:\/\//i.test(credential.fileUrl.trim()))) return { key: "validation.profileFileUrl" };
  }

  if (form.purpose === "LANDING_PAGE") {
    if (form.landing.imageUrl.trim() && !/^https?:\/\//i.test(form.landing.imageUrl.trim())) return { key: "validation.imageUrl" };
    if (form.landing.buttonUrl.trim() && !/^https?:\/\//i.test(form.landing.buttonUrl.trim())) return { key: "validation.buttonUrl" };
  }
  if (form.purpose === "VCARD") {
    if (form.vcard.email.trim() && !/^\S+@\S+\.\S+$/.test(form.vcard.email.trim())) return { key: "validation.email" };
    if (form.vcard.website.trim() && !/^https?:\/\//i.test(form.vcard.website.trim())) return { key: "validation.profileWebsite" };
    if (form.vcard.locationMapUrl.trim() && !/^https?:\/\//i.test(form.vcard.locationMapUrl.trim())) return { key: "validation.profileMapUrl" };
    if (form.vcard.bannerImageUrl.trim() && !isValidVCardImageUrl(form.vcard.bannerImageUrl.trim())) return { key: "validation.profileFileUrl" };
    if (form.vcard.verificationImages.some((item) => item.imageUrl.trim() && !isValidVCardImageUrl(item.imageUrl.trim()))) return { key: "validation.profileFileUrl" };
    if (form.vcard.portfolioItems.some((item) => item.imageUrl.trim() && (!isValidVCardImageUrl(item.imageUrl.trim()) || !item.caption.trim()))) return { key: "validation.profileProjectUrl" };
    if (vCardSocialPresets.some((preset) => form.vcard.socialProfiles[preset].trim() && !normalizeVCardSocialUrl(preset, form.vcard.socialProfiles[preset]))) return { key: "validation.profileSocialUrl" };
    if (form.socialLinks.some((link) => (link.label.trim() || link.url.trim()) && (!link.label.trim() || !link.url.trim() || !/^https?:\/\//i.test(link.url.trim())))) return { key: "validation.profileSocialUrl" };
  }
  if (form.purpose === "MENU") {
    const items = form.menuItems.filter((item) => item.name.trim());
    if (!items.length) return { key: "validation.menuItemRequired" };
    if (items.some((item) => !item.category.trim() || !item.priceETB.trim() || !Number.isFinite(Number(item.priceETB)) || Number(item.priceETB) < 0)) return { key: "validation.menuCategoryPrice" };
    const restaurantMode = form.menuSectorId === "restaurant-dining";
    if (items.some((item) => [item.imageUrl, ...item.imageUrls].some((url) => url.trim() && (restaurantMode ? !isSafeLogoUrl(url.trim()) : !/^https?:\/\//i.test(url.trim()))))) return { key: "validation.menuImageUrl" };
    if (restaurantMode) {
      if (form.restaurant.contactEmail.trim() && !/^\S+@\S+\.\S+$/.test(form.restaurant.contactEmail.trim())) return { key: "validation.email" };
      if (vCardSocialPresets.some((preset) => (form.restaurant.socialProfiles?.[preset] ?? "").trim() && !normalizeVCardSocialUrl(preset, form.restaurant.socialProfiles?.[preset] ?? ""))) return { key: "validation.profileSocialUrl" };
      if ((form.restaurant.customSocialLinks ?? []).some((link) => (link.label.trim() || link.url.trim()) && (!link.label.trim() || !link.url.trim() || !/^https?:\/\//i.test(link.url.trim())))) return { key: "validation.profileSocialUrl" };
      if (form.restaurant.socialLinks.some((link) => (link.label.trim() || link.url.trim()) && (!link.label.trim() || !link.url.trim() || !/^https?:\/\//i.test(link.url.trim())))) return { key: "validation.profileSocialUrl" };
      const brandColors = [form.restaurant.brandPrimaryColor, form.restaurant.brandAccentColor, form.restaurant.brandSurfaceColor, form.restaurant.brandTextColor].filter((color): color is string => typeof color === "string" && Boolean(color.trim()));
      if (brandColors.some((color) => !/^#[\da-f]{6}$/i.test(color))) return { key: "validation.invalidAccent" };
      if (form.restaurant.heroImageUrl.trim() && !isSafeLogoUrl(form.restaurant.heroImageUrl.trim())) return { key: "validation.menuImageUrl" };
      if (form.restaurant.reservationUrl.trim() && !/^https?:\/\//i.test(form.restaurant.reservationUrl.trim())) return { key: "validation.menuImageUrl" };
      if (form.restaurant.paymentMethods.some((method) => method.link.trim() && !/^https?:\/\//i.test(method.link.trim()))) return { key: "validation.menuImageUrl" };
      if (form.restaurant.promoBanners.some((banner) => banner.link.trim() && !/^https?:\/\//i.test(banner.link.trim()))) return { key: "validation.menuImageUrl" };
      if (items.some((item) => !/^[A-Za-z]{3}$/.test(item.currency.trim()))) return { key: "validation.menuCategoryPrice" };
      if (form.restaurant.tableCount.trim() && (!Number.isInteger(Number(form.restaurant.tableCount)) || Number(form.restaurant.tableCount) < 0 || Number(form.restaurant.tableCount) > 10000)) return { key: "validation.menuCategoryPrice" };
      if (form.restaurant.tableOrderingEnabled) {
        const from = Number(form.restaurant.tableNumberFrom);
        const to = Number(form.restaurant.tableNumberTo);
        if (!form.restaurant.tableNumberFrom.trim() || !form.restaurant.tableNumberTo.trim() || !Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < from || to > 10000) return { key: "validation.menuCategoryPrice" };
      }
      if (!/^#[\da-f]{6}$/i.test(form.profile.qrPageBackground)) return { key: "validation.qrContrast" };
    }
    if (form.telebirr.checkoutUrl.trim() && !/^https?:\/\//i.test(form.telebirr.checkoutUrl.trim())) return { key: "validation.checkoutUrl" };
  }
  if (form.purpose === "TOURISM_AUDIO") {
    if (!Object.values(form.audioLinks).some((link) => link.trim())) return { key: "validation.audioRequired" };
    if (!form.gps.latitude.trim() || !form.gps.longitude.trim() || !Number.isFinite(Number(form.gps.latitude)) || !Number.isFinite(Number(form.gps.longitude))) return { key: "validation.coordinates" };
    const latitude = Number(form.gps.latitude);
    const longitude = Number(form.gps.longitude);
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return { key: "validation.gpsRange" };
    if (Object.values(form.audioLinks).some((link) => link.trim() && !/^https?:\/\//i.test(link.trim()))) return { key: "validation.audioUrl" };
    if (form.historicalMedia.some((item) => item.url.trim() && !/^https?:\/\//i.test(item.url.trim()))) return { key: "validation.mediaUrl" };
  }
  if (form.purpose === "PDF") {
    if (!form.pdf.fileUrl.trim() || !/^https?:\/\//i.test(form.pdf.fileUrl.trim())) return { key: "validation.pdfUrl" };
    if (!form.pdf.fileName.trim()) return { key: "validation.pdfFileName" };
    if (form.pdf.fileSizeBytes.trim() && (!Number.isInteger(Number(form.pdf.fileSizeBytes)) || Number(form.pdf.fileSizeBytes) <= 0)) return { key: "validation.fileSize" };
  }
  if (form.purpose === "LOCAL_PAYMENTS" && !/^https?:\/\//i.test(form.paymentUrl.trim())) return { key: "validation.paymentUrl" };

  return null;
}

function describeInvalidField(form: WizardForm, key: MessageKey): string {
  const badUrl = (value: string) => Boolean(value.trim()) && !/^https?:\/\//i.test(value.trim());
  if (form.purpose === "VCARD" && key === "validation.profileWebsite" && badUrl(form.vcard.website)) return "Contact details > Website / portfolio URL";
  if (form.purpose === "VCARD" && key === "validation.profileMapUrl" && badUrl(form.vcard.locationMapUrl)) return "Contact details > Location > Map URL";
  if (form.purpose === "VCARD" && key === "validation.profileFileUrl") { if (form.vcard.bannerImageUrl.trim() && !isValidVCardImageUrl(form.vcard.bannerImageUrl.trim())) return "Contact details > Banner background image URL"; const index = form.vcard.verificationImages.findIndex((item) => item.imageUrl.trim() && !isValidVCardImageUrl(item.imageUrl.trim())); return `Contact details > Verification / credential image ${index + 1} URL`; }
  if (form.purpose === "VCARD" && key === "validation.profileProjectUrl") {
    const index = form.vcard.portfolioItems.findIndex((item) => (item.imageUrl.trim() && !isValidVCardImageUrl(item.imageUrl.trim())) || (item.imageUrl.trim() && !item.caption.trim()));
    return `Contact details > Recent work / portfolio > Image ${index + 1} (valid image URL and caption required)`;
  }
  if (form.purpose === "VCARD" && key === "validation.profileSocialUrl") {
    const invalidPreset = vCardSocialPresets.find((preset) => form.vcard.socialProfiles[preset].trim() && !normalizeVCardSocialUrl(preset, form.vcard.socialProfiles[preset]));
    if (invalidPreset) return `Contact details > ${vCardSocialLabels[invalidPreset]}`;
    const index = form.socialLinks.findIndex((item) => (item.label.trim() || item.url.trim()) && (!item.label.trim() || !item.url.trim() || badUrl(item.url)));
    return `Contact details > Custom link ${index + 1} > Label and valid URL required`;
  }
  if (key === "validation.profileProjectUrl") {
    for (const [index, project] of form.profile.projects.entries()) {
      if (badUrl(project.url)) return `Showcase > Project ${index + 1} > Project URL`;
      if (badUrl(project.imageUrl)) return `Showcase > Project ${index + 1} > Image URL`;
      for (const [stepIndex, step] of project.steps.entries()) if (badUrl(step.imageUrl)) return `Showcase > Project ${index + 1} > Step ${stepIndex + 1} > Image URL`;
    }
    for (const [index, item] of form.profile.products.entries()) {
      if (badUrl(item.imageUrl)) return `Showcase > Product ${index + 1} > Image URL`;
      if (item.price.trim() && (!Number.isFinite(Number(item.price)) || Number(item.price) < 0)) return `Showcase > Product ${index + 1} > Price`;
      for (const [childIndex, child] of item.variants.entries()) if (badUrl(child.imageUrl)) return `Showcase > Product ${index + 1} > Detail ${childIndex + 1} > Image URL`;
    }
    for (const [index, item] of form.profile.services.entries()) {
      if (badUrl(item.imageUrl)) return `Showcase > Service ${index + 1} > Image URL`;
      if (item.price.trim() && (!Number.isFinite(Number(item.price)) || Number(item.price) < 0)) return `Showcase > Service ${index + 1} > Price`;
    }
  }
  if (key === "validation.profileWebsite") {
    if (badUrl(form.profile.website)) return "Profile > Website URL";
    if (badUrl(form.profile.announcements.find((item) => badUrl(item.link ?? ""))?.link ?? "")) return `Announcements > Link URL`;
  }
  if (key === "validation.profileFileUrl") {
    if (badUrl(form.profile.announcements.find((item) => badUrl(item.mediaUrl ?? ""))?.mediaUrl ?? "") || form.profile.announcements.some((item) => item.type && item.type !== "text" && (item.text.trim() || item.badge?.trim() || item.link?.trim()) && !item.mediaUrl?.trim())) return "Announcements > Media URL (enter a valid HTTP or HTTPS URL, or upload media)";
    return "Profile > Credentials > File URL (enter a valid HTTP or HTTPS URL)";
  }
  if (form.menuSectorId === "restaurant-dining" && key === "validation.profileSocialUrl") {
    const invalidPreset = vCardSocialPresets.find((preset) => (form.restaurant.socialProfiles?.[preset] ?? "").trim() && !normalizeVCardSocialUrl(preset, form.restaurant.socialProfiles?.[preset] ?? ""));
    if (invalidPreset) return `Identity & dining mode > ${vCardSocialLabels[invalidPreset]} (enter a username/handle or full profile URL)`;
    const customIndex = (form.restaurant.customSocialLinks ?? []).findIndex((item) => (item.label.trim() || item.url.trim()) && (!item.label.trim() || !item.url.trim() || badUrl(item.url)));
    if (customIndex >= 0) return `Identity & dining mode > Custom link ${customIndex + 1} > Label and valid URL required`;
    return "Identity & dining mode > Social media links";
  }
  if (key === "validation.profileSocialUrl") return `Profile > Social links > ${form.profile.socialLinks.findIndex((item) => badUrl(item.url)) + 1} > URL`;
  if (form.menuSectorId === "restaurant-dining" && key === "validation.invalidAccent") return "Identity & dining mode > Brand identity colors (choose a valid #RRGGBB color)";
  if (key === "validation.profileMapUrl") return "Profile > Map URL";
  if (key === "validation.email") return form.purpose === "SECTOR_PROFILE" ? "Profile > Email" : "Contact details > Email";
  if (key === "validation.profileNameRequired") return "Profile > First name and Last name";
  if (key === "validation.profileRoleRequired") return "Profile > Role";
  if (key === "validation.customSectorRequired") return "Profile > Custom sector name";
  if (key === "validation.titleRequired") return "QR details > Title";
  if (key === "validation.choosePurpose") return "QR details > Destination type";
  if (key === "validation.brandNameTooLong") return "Branding > Brand name (maximum 120 characters)";
  if (key === "validation.invalidAccent") return "Branding > Accent color";
  if (key === "validation.qrContrast") return !isScanSafeQrForeground(form.branding.qrForeground) ? "QR styling > Body/modules color (at least 4.5:1 contrast against white)" : "QR styling > Eyes/frame accent color (at least 4.5:1 contrast against white)";
  if (key === "validation.logoUrl") return "Branding > Logo URL";
  if (key === "validation.imageUrl") return "Landing page > Hero image URL";
  if (key === "validation.buttonUrl") return "Landing page > Button URL";
  if (key === "validation.contactNames") return "Contact details > First name and Last name";
  if (key === "validation.menuItemRequired") return "Menu > Add at least one named item";
  if (key === "validation.menuCategoryPrice") {
    if (form.menuSectorId === "restaurant-dining") {
      if (form.restaurant.tableCount.trim() && (!Number.isInteger(Number(form.restaurant.tableCount)) || Number(form.restaurant.tableCount) < 0 || Number(form.restaurant.tableCount) > 10000)) return "Identity & dining mode > Table count (whole number, 0–10,000)";
      if (form.restaurant.tableOrderingEnabled && (!form.restaurant.tableNumberFrom.trim() || !form.restaurant.tableNumberTo.trim() || !Number.isInteger(Number(form.restaurant.tableNumberFrom)) || !Number.isInteger(Number(form.restaurant.tableNumberTo)) || Number(form.restaurant.tableNumberTo) < Number(form.restaurant.tableNumberFrom) || Number(form.restaurant.tableNumberTo) > 10000)) return "Reservations & payments > Table number range (whole numbers, end must be at least start)";
      const badCurrency = form.menuItems.findIndex((item) => item.name.trim() && !/^[A-Za-z]{3}$/.test(item.currency.trim()));
      if (badCurrency >= 0) return `Menu & dishes > Dish ${badCurrency + 1} > 3-letter currency code`;
    }
    return `Menu > Item ${form.menuItems.findIndex((item) => !item.category.trim() || !item.priceETB.trim() || !Number.isFinite(Number(item.priceETB)) || Number(item.priceETB) < 0) + 1} > Category or price`;
  }
  if (key === "validation.menuImageUrl") {
    if (form.menuSectorId === "restaurant-dining") {
      if (form.restaurant.heroImageUrl.trim() && !isSafeLogoUrl(form.restaurant.heroImageUrl.trim())) return "Identity & dining mode > Hero cover URL";
      if (form.restaurant.reservationUrl.trim() && badUrl(form.restaurant.reservationUrl)) return "Reservations & payments > Reservation URL";
      const methodIndex = form.restaurant.paymentMethods.findIndex((method) => method.link.trim() && badUrl(method.link));
      if (methodIndex >= 0) return `Reservations & payments > Payment method ${methodIndex + 1} URL`;
      const promoIndex = form.restaurant.promoBanners.findIndex((banner) => banner.link.trim() && badUrl(banner.link));
      if (promoIndex >= 0) return `Menu & dishes > Promo banner ${promoIndex + 1} > Link URL`;
      const itemIndex = form.menuItems.findIndex((item) => item.name.trim() && item.imageUrl.trim() && !isSafeLogoUrl(item.imageUrl.trim()));
      return `Menu & dishes > Dish ${itemIndex + 1} > Image URL or upload`;
    }
    return `Menu > Item ${form.menuItems.findIndex((item) => badUrl(item.imageUrl)) + 1} > Image URL`;
  }
  if (key === "validation.checkoutUrl") return "Menu > Telebirr checkout URL";
  if (key === "validation.audioRequired") return "Tourism audio > Add at least one audio URL";
  if (key === "validation.coordinates") return "Tourism audio > Latitude and Longitude";
  if (key === "validation.gpsRange") return "Tourism audio > Latitude (-90 to 90) or Longitude (-180 to 180)";
  if (key === "validation.audioUrl") return "Tourism audio > Audio URL (enter a valid HTTP or HTTPS URL)";
  if (key === "validation.mediaUrl") return "Tourism audio > Historical media URL";
  if (key === "validation.pdfUrl") return "PDF destination > File URL (enter a valid HTTP or HTTPS URL)";
  if (key === "validation.pdfFileName") return "PDF destination > File name";
  if (key === "validation.fileSize") return "PDF destination > File size";
  if (key === "validation.paymentUrl") return "Payment destination > Payment URL (enter a valid HTTP or HTTPS URL)";
  return "Review the corresponding field";
}

export function validateWizardForm(form: WizardForm): WizardValidationError | null {
  const issue = findWizardValidationError(form);
  return issue ? { ...issue, field: describeInvalidField(form, issue.key) } : null;
}

export function buildDestinationPayload(form: WizardForm): Record<string, unknown> {
  const branding: Record<string, string> = {};
  if (form.branding.brandName.trim()) branding.brandName = form.branding.brandName.trim();
  if (form.branding.logoUrl.trim()) branding.logoUrl = form.branding.logoUrl.trim();
  if (/^#[\da-f]{6}$/i.test(form.branding.accentColor)) branding.accentColor = form.branding.accentColor.toUpperCase();
  if (/^#[\da-f]{6}$/i.test(form.branding.qrForeground)) branding.qrForeground = form.branding.qrForeground.toUpperCase();
  const localizedContent: LocalizedContent = {};
  for (const locale of uniqueLocaleCodes) {
    const source = form.localizedContent[locale];
    if (!source) continue;
    const copy: LocalizedTextOverride = {};
    for (const field of ["title", "description", "summary", "body", "buttonLabel", "displayName"] as const) {
      const value = source[field];
      if (typeof value === "string" && value.trim()) copy[field] = value.trim();
    }
    if (source.fields) {
      const fields = Object.fromEntries(Object.entries(source.fields).filter(([, value]) => value.trim()).map(([key, value]) => [key, value.trim()]));
      if (Object.keys(fields).length) copy.fields = fields;
    }
    if (Object.keys(copy).length) localizedContent[locale] = copy;
  }
  const withBranding = (payload: Record<string, unknown>) => ({
    ...payload,
    ...(form.description.trim() ? { description: form.description.trim() } : {}),
    ...(Object.keys(localizedContent).length ? { localizedContent } : {}),
    ...(Object.keys(branding).length ? { branding } : {}),
  });

  if (form.purpose === "SECTOR_PROFILE") {
    return withBranding({
      profileVersion: 1,
      sector: form.profile.sector,
      entityType: form.profile.entityType,
      customSectorName: optional(form.profile.customSectorName),
      firstName: form.profile.firstName.trim(),
      lastName: form.profile.lastName.trim(),
      role: optional(form.profile.role),
      mandate: optional(form.profile.mandate),
      jurisdiction: optional(form.profile.jurisdiction),
      leadership: optional(form.profile.leadership),
      members: optional(form.profile.members),
      organization: optional(form.profile.organization),
      tagline: optional(form.profile.tagline),
      bio: optional(form.profile.bio),
      aboutImageUrl: optionalWebUrl(form.profile.aboutImageUrl),
      spotlight: optional(form.profile.spotlight),
      spotlightType: form.profile.spotlightType,
      spotlightMediaUrl: optionalWebUrl(form.profile.spotlightMediaUrl),
      announcements: form.profile.announcements
        .filter((item) => item.text.trim() || item.mediaUrl?.trim())
        .map((item) => ({
          ...(item.text.trim() ? { text: item.text.trim() } : {}),
          type: item.type ?? (item.mediaUrl ? "image" : "text"),
          badge: optional(item.badge ?? ""),
          link: optionalWebUrl(item.link ?? ""),
          mediaUrl: optionalWebUrl(item.mediaUrl ?? ""),
        })),
      phone: optional(form.profile.phone),
      email: optional(form.profile.email),
      hours: optional(form.profile.hours),
      website: optionalWebUrl(form.profile.website),
      address: optional(form.profile.address),
      mapUrl: optionalWebUrl(form.profile.mapUrl),
      socialLinks: form.profile.socialLinks.filter((item) => item.url.trim()).map((item) => ({ platform: item.platform.trim() || "Social", label: item.label.trim() || item.platform.trim() || "Profile", url: item.url.trim(), ...(item.avatarUrl?.trim() ? { avatarUrl: item.avatarUrl.trim() } : {}) })),
      highlights: form.profile.highlights.map((item) => item.trim()).filter(Boolean),
      projects: form.profile.projects.filter((item) => item.title.trim()).map((item) => ({ title: item.title.trim(), description: optional(item.description), url: optionalWebUrl(item.url), imageUrl: optionalWebUrl(item.imageUrl), steps: item.steps.filter((step) => step.title.trim() || step.description.trim() || step.imageUrl.trim() || step.children.some((child) => child.title.trim() || child.description.trim() || child.attachments.length)).map((step) => ({ title: step.title.trim() || "Step", description: optional(step.description), imageUrl: optionalWebUrl(step.imageUrl), ...(step.children.some((child) => child.title.trim() || child.description.trim() || child.attachments.length) ? { children: step.children.filter((child) => child.title.trim() || child.description.trim() || child.attachments.length).map((child) => ({ title: child.title.trim() || "Detail", description: optional(child.description), ...(child.attachments.length ? { attachments: child.attachments.filter((file) => file.url.trim()).map((file) => ({ url: file.url, fileName: file.fileName, mimeType: file.mimeType, ...(file.fileSizeBytes ? { fileSizeBytes: file.fileSizeBytes } : {}) })) } : {}) })) } : {}) })) })),
      showcaseMode: form.profile.showcaseMode,
      products: form.profile.products.filter((item) => item.name.trim()).map((item) => ({ name: item.name.trim(), description: optional(item.description), imageUrl: optionalWebUrl(item.imageUrl), price: item.price.trim() ? Number(item.price) : undefined, currency: optional(item.currency), availability: item.availability, ...(item.variants.some((variant) => variant.title.trim() || variant.description.trim() || variant.imageUrl.trim() || variant.link.trim() || variant.attachments.length) ? { variants: item.variants.filter((variant) => variant.title.trim() || variant.description.trim() || variant.imageUrl.trim() || variant.link.trim() || variant.attachments.length).map((variant) => ({ title: optional(variant.title), description: optional(variant.description), imageUrl: optionalWebUrl(variant.imageUrl), link: optionalWebUrl(variant.link), ...(variant.attachments.length ? { attachments: variant.attachments.filter((file) => file.url.trim()).map((file) => ({ url: file.url, fileName: file.fileName, mimeType: file.mimeType, ...(file.fileSizeBytes ? { fileSizeBytes: file.fileSizeBytes } : {}) })) } : {}) })) } : {}) })),
      services: form.profile.services.filter((item) => item.name.trim()).map((item) => ({ name: item.name.trim(), description: optional(item.description), imageUrl: optionalWebUrl(item.imageUrl), price: item.price.trim() ? Number(item.price) : undefined, currency: optional(item.currency), duration: optional(item.duration) })),
      credentials: form.profile.credentials.filter((item) => item.fileUrl.trim()).map((item) => ({ title: item.title.trim(), issuer: optional(item.issuer), year: optional(item.year), fileUrl: item.fileUrl.trim(), fileName: item.fileName.trim(), mimeType: item.mimeType, allowVisitorDownload: item.allowVisitorDownload === true })),
      reviews: form.profile.reviews.filter((item) => item.quote.trim()).map((item) => ({ name: item.name.trim(), role: optional(item.role), rating: item.rating, quote: item.quote.trim() })),
      customFields: form.profile.customFields.filter((item) => item.label.trim() && item.value.trim()).map((item) => ({ id: item.id.trim() || `field-${Math.random().toString(36).slice(2, 8)}`, label: item.label.trim(), type: item.type, value: item.value.trim() })),
      sectionVisibility: form.profile.sectionVisibility,
      qrPageBackground: form.profile.qrPageBackground,
      qrEyeColor: form.profile.qrEyeColor,
      qrFrame: form.profile.qrFrame,
      qrDots: form.profile.qrDots,
      qrLogoPlacement: form.profile.qrLogoPlacement,
    });
  }

  if (form.purpose === "LANDING_PAGE") {
    return withBranding({
      title: form.title.trim(),
      summary: optional(form.landing.summary),
      body: optional(form.landing.body),
      imageUrl: optionalWebUrl(form.landing.imageUrl),
      buttonLabel: optional(form.landing.buttonLabel),
      buttonUrl: optionalWebUrl(form.landing.buttonUrl),
    });
  }

  if (form.purpose === "VCARD") {
    const fullName = form.vcard.fullName.trim() || `${form.vcard.firstName} ${form.vcard.lastName}`.trim();
    const nameParts = fullName.split(/\s+/).filter(Boolean);
    const firstName = form.vcard.firstName.trim() || nameParts[0] || "";
    const lastName = form.vcard.lastName.trim() || nameParts.slice(1).join(" ");
    const presetSocialLinks = vCardSocialPresets.flatMap((preset) => {
      const url = normalizeVCardSocialUrl(preset, form.vcard.socialProfiles[preset]);
      return url ? [{ platform: vCardSocialLabels[preset], label: vCardSocialLabels[preset], url }] : [];
    });
    return withBranding({
      fullName: optional(fullName),
      firstName: optional(firstName),
      lastName: optional(lastName),
      phone: optional(form.vcard.phone),
      email: optional(form.vcard.email),
      organization: optional(form.vcard.organization),
      jobTitle: optional(form.vcard.jobTitle),
      shortBio: optional(form.vcard.shortBio),
      workingHours: optional(form.vcard.workingHours),
      website: optionalWebUrl(form.vcard.website),
      address: optional(form.vcard.address),
      location: optional(form.vcard.location || form.vcard.address),
      locationMapUrl: optionalWebUrl(form.vcard.locationMapUrl),
      bannerImageUrl: optional(form.vcard.bannerImageUrl),
      verificationImages: form.vcard.verificationImages.filter((item) => item.imageUrl.trim()).slice(0, 15).map((item) => ({ imageUrl: item.imageUrl.trim(), ...(item.caption.trim() ? { caption: item.caption.trim() } : {}) })),
      portfolioItems: form.vcard.portfolioItems.filter((item) => item.imageUrl.trim() && item.caption.trim()).slice(0, 15).map((item) => ({ imageUrl: item.imageUrl.trim(), caption: item.caption.trim() })),
      socialLinks: [...presetSocialLinks, ...form.socialLinks.filter((link) => link.label.trim() && link.url.trim()).map((link) => ({ platform: link.platform.trim() || "Custom", label: link.label.trim(), url: link.url.trim() }))],
      pageBackground: form.vcard.pageBackground,
      cardBackground: form.vcard.cardBackground,
      surfaceBackground: form.vcard.surfaceBackground,
      textColor: form.vcard.textColor,
      mutedTextColor: form.vcard.mutedTextColor,
      profileImagePlacement: form.vcard.profileImagePlacement,
      profileImageShape: form.vcard.profileImageShape,
      qrPageBackground: form.profile.qrPageBackground,
      qrEyeColor: form.profile.qrEyeColor,
      qrFrame: form.profile.qrFrame,
      qrDots: form.profile.qrDots,
      qrLogoPlacement: form.profile.qrLogoPlacement,
    });
  }

  if (form.purpose === "MENU") {
    const grouped = new Map<string, { name: string; description?: string; items: { name: string; description?: string; priceETB: number; currency: string; imageUrl?: string; imageUrls?: string[]; isAvailable: boolean; dietaryTags: string[]; originTags?: string[]; moodTags?: string[]; dynamicAttributes?: DynamicAttributes }[] }>();
    for (const item of form.menuItems.filter((row) => row.name.trim())) {
      const categoryName = item.category.trim() || "Main menu";
      const category = grouped.get(categoryName) ?? { name: categoryName, description: optional(item.categoryDescription), items: [] };
      if (!category.description && item.categoryDescription.trim()) category.description = item.categoryDescription.trim();
      const imageUrls = (item.imageUrls.length ? item.imageUrls : item.imageUrl ? [item.imageUrl] : []).map((url) => url.trim()).filter(Boolean).slice(0, 3);
      category.items.push({
        name: item.name.trim(),
        description: optional(item.description),
        priceETB: Number(item.priceETB),
        currency: item.currency.trim().toUpperCase() || "ETB",
        imageUrl: optionalWebUrl(imageUrls[0] ?? item.imageUrl),
        ...(imageUrls.length ? { imageUrls } : {}),
        isAvailable: item.isAvailable,
        dietaryTags: item.dietaryTags.map((tag) => tag.trim()).filter(Boolean),
        ...((form.menuSectorId === "cafe-coffee-shop" || form.menuSectorId === "bakery-pastry" || form.menuSectorId === "fast-food-takeaway" || form.menuSectorId === "juice-bar-smoothie" || form.menuSectorId === "lounge-bar-wine" || form.menuSectorId === "catering-event-food") && item.originTags?.length ? { originTags: item.originTags.map((tag) => tag.trim()).filter(Boolean) } : {}),
        ...((form.menuSectorId === "cafe-coffee-shop" || form.menuSectorId === "bakery-pastry" || form.menuSectorId === "fast-food-takeaway" || form.menuSectorId === "juice-bar-smoothie" || form.menuSectorId === "lounge-bar-wine" || form.menuSectorId === "catering-event-food") && item.moodTags?.length ? { moodTags: item.moodTags.map((tag) => tag.trim()).filter(Boolean) } : {}),
        ...(item.modifiers?.length ? { modifiers: item.modifiers.filter((modifier) => modifier.group.trim() && modifier.options.length).map((modifier) => ({ group: modifier.group.trim(), options: modifier.options.map((option) => option.trim()).filter(Boolean), required: modifier.required === true })) } : {}),
        ...(dynamicAttributesForPayload(item.dynamicAttributes) ? { dynamicAttributes: dynamicAttributesForPayload(item.dynamicAttributes) } : {}),
      });
      grouped.set(categoryName, category);
    }
    const sectorCategoryOrder: string[] = form.menuSectorId && form.menuSectorId in remainingSectorExperienceKeys ? (((form as unknown as Record<string, SectorSettings>)[remainingSectorSettingsKeys[form.menuSectorId as RemainingSectorId]]?.categoryOrder) ?? []) : [];
    const categoryNames = form.menuSectorId === "restaurant-dining"
      ? [...form.restaurant.categoryOrder.filter((name, index, rows) => grouped.has(name) && rows.indexOf(name) === index), ...[...grouped.keys()].filter((name) => !form.restaurant.categoryOrder.includes(name))]
      : form.menuSectorId === "cafe-coffee-shop"
        ? [...form.cafe.categoryOrder.filter((name, index, rows) => grouped.has(name) && rows.indexOf(name) === index), ...[...grouped.keys()].filter((name) => !form.cafe.categoryOrder.includes(name))]
        : form.menuSectorId === "bakery-pastry"
          ? [...form.bakery.categoryOrder.filter((name, index, rows) => grouped.has(name) && rows.indexOf(name) === index), ...[...grouped.keys()].filter((name) => !form.bakery.categoryOrder.includes(name))]
          : form.menuSectorId === "fast-food-takeaway"
            ? [...form.fastfood.categoryOrder.filter((name, index, rows) => grouped.has(name) && rows.indexOf(name) === index), ...[...grouped.keys()].filter((name) => !form.fastfood.categoryOrder.includes(name))]
            : form.menuSectorId === "juice-bar-smoothie"
              ? [...form.juice.categoryOrder.filter((name, index, rows) => grouped.has(name) && rows.indexOf(name) === index), ...[...grouped.keys()].filter((name) => !form.juice.categoryOrder.includes(name))]
              : form.menuSectorId === "lounge-bar-wine"
                ? [...form.lounge.categoryOrder.filter((name, index, rows) => grouped.has(name) && rows.indexOf(name) === index), ...[...grouped.keys()].filter((name) => !form.lounge.categoryOrder.includes(name))]
                : form.menuSectorId === "catering-event-food"
                  ? [...form.catering.categoryOrder.filter((name, index, rows) => grouped.has(name) && rows.indexOf(name) === index), ...[...grouped.keys()].filter((name) => !form.catering.categoryOrder.includes(name))]
                  : form.menuSectorId && form.menuSectorId in remainingSectorExperienceKeys
                    ? [...sectorCategoryOrder.filter((name, index, rows) => grouped.has(name) && rows.indexOf(name) === index), ...[...grouped.keys()].filter((name) => !sectorCategoryOrder.includes(name))]
                    : [...grouped.keys()];
    const categories = categoryNames.map((name) => grouped.get(name)).filter((category): category is NonNullable<typeof category> => Boolean(category));
    const metadata = pairsToRecord(form.telebirr.metadata);
    const checkout = form.telebirr.checkoutUrl.trim() || form.telebirr.merchantCode.trim() || form.telebirr.merchantName.trim() || metadata
      ? {
          merchantName: form.telebirr.merchantName.trim() || "Telebirr merchant",
          merchantCode: optional(form.telebirr.merchantCode),
          checkoutUrl: optionalWebUrl(form.telebirr.checkoutUrl),
          metadata,
        }
      : undefined;
    const cafeSettingsForPayload: CafeSettings = form.menuSectorId === "bakery-pastry" ? form.bakery : form.menuSectorId === "fast-food-takeaway" ? form.fastfood : form.menuSectorId === "juice-bar-smoothie" ? form.juice : form.menuSectorId === "lounge-bar-wine" ? form.lounge : form.menuSectorId === "catering-event-food" ? form.catering : form.menuSectorId && form.menuSectorId in remainingSectorExperienceKeys ? ((form as unknown as Record<string, SectorSettings>)[remainingSectorSettingsKeys[form.menuSectorId as RemainingSectorId]] ?? form.cafe) : form.cafe;
    const genericSettingsRecord = cafeSettingsForPayload as unknown as Record<string, unknown>;
    const messagingContactFields = Object.fromEntries(["messagingProfiles", "messagingMainPage", "messagingLinks", "customMessagingLinks"].flatMap((field) => genericSettingsRecord[field] === undefined ? [] : [[field, genericSettingsRecord[field]]]));
    const cafe = (form.menuSectorId === "cafe-coffee-shop" || form.menuSectorId === "bakery-pastry" || form.menuSectorId === "fast-food-takeaway" || form.menuSectorId === "juice-bar-smoothie" || form.menuSectorId === "lounge-bar-wine" || form.menuSectorId === "catering-event-food" || (form.menuSectorId && form.menuSectorId in remainingSectorExperienceKeys)) ? {
      tagline: optional(cafeSettingsForPayload.tagline), heroImageUrl: optionalWebUrl(cafeSettingsForPayload.heroImageUrl), vibeTags: cafeSettingsForPayload.vibeTags.map((tag) => tag.trim()).filter(Boolean), hours: optional(cafeSettingsForPayload.hours), isOpen: cafeSettingsForPayload.isOpen,
      tableCount: cafeSettingsForPayload.tableCount.trim() ? Number(cafeSettingsForPayload.tableCount) : undefined, address: optional(cafeSettingsForPayload.address), contact: { phone: optional(cafeSettingsForPayload.contactPhone), email: optional(cafeSettingsForPayload.contactEmail), socialLinks: [...(cafeSettingsForPayload.customSocialLinks ?? []), ...cafeSettingsForPayload.socialLinks].filter((link) => link.label.trim() && link.url.trim()).map((link) => ({ platform: link.platform.trim() || "Custom", label: link.label.trim(), url: link.url.trim() })), socialProfiles: cafeSettingsForPayload.socialProfiles, socialMainPage: cafeSettingsForPayload.socialMainPage, customSocialLinks: cafeSettingsForPayload.customSocialLinks ?? [], ...messagingContactFields },
      wifi: { enabled: cafeSettingsForPayload.wifiEnabled, ssid: optional(cafeSettingsForPayload.wifiSsid), password: optional(cafeSettingsForPayload.wifiPassword) }, categoryOrder: categoryNames, sortMode: cafeSettingsForPayload.sortMode,
      tableOrdering: { enabled: cafeSettingsForPayload.tableOrderingEnabled, from: cafeSettingsForPayload.tableNumberFrom.trim() ? Number(cafeSettingsForPayload.tableNumberFrom) : undefined, to: cafeSettingsForPayload.tableNumberTo.trim() ? Number(cafeSettingsForPayload.tableNumberTo) : undefined },
      countryRegion: optional(cafeSettingsForPayload.countryRegion), currency: cafeSettingsForPayload.currency.trim().toUpperCase() || "ETB", moodFilter: optional(cafeSettingsForPayload.moodFilter), moodFilters: cafeSettingsForPayload.moodFilters.filter((value): value is "High Energy" | "Cozy" | "Iced" | "Low Caffeine" => ["High Energy", "Cozy", "Iced", "Low Caffeine"].includes(value)),
      service: { pickup: cafeSettingsForPayload.pickupEnabled, takeaway: cafeSettingsForPayload.takeawayEnabled, callBarista: cafeSettingsForPayload.callBaristaEnabled }, sharedTableEnabled: cafeSettingsForPayload.sharedTableEnabled, barista: { enabled: cafeSettingsForPayload.baristaStatusEnabled, status: optional(cafeSettingsForPayload.baristaStatus), note: optional(cafeSettingsForPayload.baristaNote) }, paymentRegion: cafeSettingsForPayload.paymentRegion,
      paymentMethods: cafeSettingsForPayload.paymentMethods.map((method) => ({ id: method.id.trim(), name: method.name.trim(), enabled: method.enabled, link: optionalWebUrl(method.link), note: optional(method.note) })).filter((method) => method.id && method.name),
      notifications: { telegram: cafeSettingsForPayload.telegramNotifications, dashboardSound: cafeSettingsForPayload.dashboardSoundNotifications, sms: cafeSettingsForPayload.smsNotifications }, brandPrimaryColor: hexOrUndefined(cafeSettingsForPayload.brandPrimaryColor), brandAccentColor: hexOrUndefined(cafeSettingsForPayload.brandAccentColor), brandSurfaceColor: hexOrUndefined(cafeSettingsForPayload.brandSurfaceColor), brandTextColor: hexOrUndefined(cafeSettingsForPayload.brandTextColor), dynamicAttributes: dynamicAttributesForPayload((cafeSettingsForPayload as SectorSettings).dynamicAttributes as DynamicAttributes | undefined),
      promoBanners: cafeSettingsForPayload.promoBanners.filter((banner) => banner.title.trim() || banner.text.trim() || banner.imageUrl.trim()).slice(0, 10).map((banner) => ({ title: optional(banner.title), text: optional(banner.text), imageUrl: optionalWebUrl(banner.imageUrl), link: optionalWebUrl(banner.link) })), communityCards: cafeSettingsForPayload.communityCards.filter((card) => card.title.trim() || card.text.trim()).slice(0, 10).map((card) => ({ title: optional(card.title), text: optional(card.text), link: optionalWebUrl(card.link) })), centerLogo: cafeSettingsForPayload.centerLogo, badgeTemplate: cafeSettingsForPayload.badgeTemplate,
    } : undefined;
    const bakeryExperience = form.menuSectorId === "bakery-pastry" && cafe ? { ...(cafe as object), freshBatchNote: optional(form.bakery.freshBatchNote), preorder: { enabled: form.bakery.preorderEnabled, leadHours: optional(form.bakery.preorderLeadHours), phone: optional(form.bakery.preorderPhone) }, customCake: { enabled: form.bakery.customCakeEnabled, note: optional(form.bakery.cakeOrderNote) }, delivery: { enabled: form.bakery.deliveryEnabled, note: optional(form.bakery.deliveryNote) } } : undefined;
    const fastFoodExperience = form.menuSectorId === "fast-food-takeaway" && cafe ? { ...(cafe as object), pickupWindowNote: optional(form.fastfood.pickupWindowNote), delivery: { enabled: form.fastfood.deliveryEnabled, areaNote: optional(form.fastfood.deliveryAreaNote) }, combos: { enabled: form.fastfood.comboDealsEnabled, note: optional(form.fastfood.comboNote) }, driveThruEnabled: form.fastfood.driveThruEnabled } : undefined;
    const juiceExperience = form.menuSectorId === "juice-bar-smoothie" && cafe ? { ...(cafe as object), freshSqueezeNote: optional(form.juice.freshSqueezeNote), subscription: { enabled: form.juice.subscriptionEnabled, note: optional(form.juice.subscriptionNote) }, detox: { enabled: form.juice.detoxProgramEnabled, note: optional(form.juice.detoxNote) }, delivery: { enabled: form.juice.deliveryEnabled, note: optional(form.juice.deliveryNote) } } : undefined;
    const loungeExperience = form.menuSectorId === "lounge-bar-wine" && cafe ? { ...(cafe as object), happyHour: { enabled: form.lounge.happyHourEnabled, note: optional(form.lounge.happyHourNote) }, liveMusicNote: optional(form.lounge.liveMusicNote), bottleService: { enabled: form.lounge.bottleServiceEnabled, note: optional(form.lounge.bottleServiceNote) }, ageNote: optional(form.lounge.ageNote) } : undefined;
    const cateringExperience = form.menuSectorId === "catering-event-food" && cafe ? { ...(cafe as object), bookingNote: optional(form.catering.bookingNote), bookingPhone: optional(form.catering.bookingPhone), minGuests: optional(form.catering.minGuests), maxGuests: optional(form.catering.maxGuests), tasting: { enabled: form.catering.tastingEnabled, note: optional(form.catering.tastingNote) }, rental: { enabled: form.catering.equipmentRentalEnabled, note: optional(form.catering.rentalNote) }, serviceAreaNote: optional(form.catering.serviceAreaNote) } : undefined;
    const sectorExperiences: Record<string, Record<string, unknown> | undefined> = {};
    if (cafe && form.menuSectorId && form.menuSectorId in remainingSectorExperienceKeys) {
      const sectorId = form.menuSectorId as RemainingSectorId;
      const sectorSettings = ((form as unknown as Record<string, SectorSettings>)[remainingSectorSettingsKeys[sectorId]] ?? cafeSettingsForPayload) as SectorSettings;
      const extras = Object.fromEntries(remainingSectorConfigs[sectorId].extras.map((extra) => extra.kind === "toggleNote" ? [extra.key, (sectorSettings as unknown as Record<string, unknown>)[extra.key] === true] : [extra.key, optional(String((sectorSettings as unknown as Record<string, unknown>)[extra.key] ?? ""))]));
      // Non-food sectors never persist cafe defaults: no Wi-Fi (unless the sector allows it), no table ordering, no cafe mood filters.
      const cfg = remainingSectorConfigs[sectorId];
      const wifi = (cafe as unknown as Record<string, unknown>).wifi as Record<string, unknown> | undefined;
      const socialMessagingFields = Object.fromEntries(["socialProfiles", "socialMainPage", "socialLinks", "customSocialLinks", "messagingProfiles", "messagingMainPage", "messagingLinks", "customMessagingLinks"].flatMap((field) => (sectorSettings as unknown as Record<string, unknown>)[field] === undefined ? [] : [[field, (sectorSettings as unknown as Record<string, unknown>)[field]]]));
      sectorExperiences[remainingSectorExperienceKeys[sectorId]] = { ...(cafe as object), ...extras,
        ...socialMessagingFields,
        wifi: cfg.builder.showWifi ? wifi : { enabled: false },
        tableOrdering: { enabled: sectorSettings.tableOrderingEnabled === true },
        moodFilter: undefined, moodFilters: [],
        service: { pickup: sectorSettings.pickupEnabled, takeaway: false, callBarista: sectorSettings.callBaristaEnabled },
      };
    }
    const restaurant = form.menuSectorId === "restaurant-dining" ? {
      tagline: optional(form.restaurant.tagline),
      heroImageUrl: optionalWebUrl(form.restaurant.heroImageUrl),
      cuisineTags: form.restaurant.cuisineTags.map((tag) => tag.trim()).filter(Boolean),
      styleTags: form.restaurant.styleTags.map((tag) => tag.trim()).filter(Boolean),
      serviceMode: form.restaurant.serviceMode,
      hours: optional(form.restaurant.hours),
      isOpen: form.restaurant.isOpen,
      dressCodeNote: optional(form.restaurant.dressCodeNote),
      tableCount: form.restaurant.tableCount.trim() ? Number(form.restaurant.tableCount) : undefined,
      address: optional(form.restaurant.address),
      contact: {
        phone: optional(form.restaurant.contactPhone),
        email: optional(form.restaurant.contactEmail),
        // Ready presets: store the built profile URL (public view + legacy readers) and the
        // raw handle map so the wizard can re-open with handles intact.
        socialProfiles: Object.fromEntries(vCardSocialPresets.flatMap((preset) => {
          const raw = (form.restaurant.socialProfiles?.[preset] ?? "").trim();
          return raw ? [[preset, raw]] : [];
        })),
        socialMainPage: Object.fromEntries(vCardSocialPresets.map((preset) => [preset, form.restaurant.socialMainPage?.[preset] === true])),
        customSocialLinks: [...(form.restaurant.customSocialLinks ?? []), ...form.restaurant.socialLinks]
          .filter((link) => link.label.trim() && link.url.trim())
          .map((link) => ({ platform: link.platform.trim() || "Custom", label: link.label.trim(), url: link.url.trim() })),
        socialLinks: [
          ...vCardSocialPresets.flatMap((preset) => {
            const url = normalizeVCardSocialUrl(preset, form.restaurant.socialProfiles?.[preset] ?? "");
            return url ? [{ platform: vCardSocialLabels[preset], label: vCardSocialLabels[preset], url }] : [];
          }),
          ...[...(form.restaurant.customSocialLinks ?? []), ...form.restaurant.socialLinks]
            .filter((link) => link.label.trim() && link.url.trim())
            .map((link) => ({ platform: link.platform.trim() || "Custom", label: link.label.trim(), url: link.url.trim() })),
        ],
      },
      brandPresetId: optional(form.restaurant.brandPresetId ?? ""),
      brandPrimaryColor: hexOrUndefined(form.restaurant.brandPrimaryColor),
      brandAccentColor: hexOrUndefined(form.restaurant.brandAccentColor),
      brandSurfaceColor: hexOrUndefined(form.restaurant.brandSurfaceColor),
      brandTextColor: hexOrUndefined(form.restaurant.brandTextColor),
      promoBanners: form.restaurant.promoBanners.filter((banner) => banner.title.trim() || banner.text.trim() || banner.imageUrl.trim()).slice(0, 10).map((banner) => ({ title: optional(banner.title), text: optional(banner.text), imageUrl: optionalWebUrl(banner.imageUrl), link: optionalWebUrl(banner.link) })),
      categoryOrder: categoryNames,
      reservations: {
        enabled: form.restaurant.reservationsEnabled,
        url: optionalWebUrl(form.restaurant.reservationUrl),
        phone: optional(form.restaurant.conciergePhone),
        note: optional(form.restaurant.reservationNote),
      },
      tableOrdering: {
        enabled: form.restaurant.tableOrderingEnabled,
        from: form.restaurant.tableNumberFrom.trim() ? Number(form.restaurant.tableNumberFrom) : undefined,
        to: form.restaurant.tableNumberTo.trim() ? Number(form.restaurant.tableNumberTo) : undefined,
      },
      paymentRegion: form.restaurant.paymentRegion,
      paymentMethods: form.restaurant.paymentMethods.map((method) => ({ id: method.id.trim(), name: method.name.trim(), enabled: method.enabled, link: optionalWebUrl(method.link), note: optional(method.note) })).filter((method) => method.id && method.name),
      notifications: { telegram: form.restaurant.telegramNotifications, dashboardSound: form.restaurant.dashboardSoundNotifications, sms: form.restaurant.smsNotifications },
      centerLogo: form.restaurant.centerLogo,
      badgeTemplate: form.restaurant.badgeTemplate,
    } : undefined;
    return withBranding({
      displayName: form.title.trim(),
      description: optional(form.description),
      sectorId: form.menuSectorId || undefined,
      categories,
      telebirrCheckout: checkout,
      restaurantExperience: restaurant,
      cafeExperience: form.menuSectorId === "cafe-coffee-shop" ? cafe : undefined,
      bakeryExperience,
      fastFoodExperience,
      juiceExperience,
      loungeExperience,
      cateringExperience,
      ...sectorExperiences,
      ...(restaurant || cafe ? {
        qrPageBackground: form.profile.qrPageBackground,
        qrEyeColor: form.profile.qrEyeColor,
        qrFrame: form.profile.qrFrame,
        qrDots: form.profile.qrDots,
        qrLogoPlacement: (restaurant ? form.restaurant.centerLogo : cafeSettingsForPayload.centerLogo) ? "center" : "none",
      } : {}),
    });
  }

  if (form.purpose === "TOURISM_AUDIO") {
    const audioLinks = Object.fromEntries(Object.entries(form.audioLinks).filter(([, link]) => link.trim()).map(([language, link]) => [language, link.trim()]));
    const transcripts = Object.fromEntries(Object.entries(form.transcripts).filter(([, text]) => text.trim()).map(([language, text]) => [language, text.trim()]));
    const altitudeMeters = optional(form.gps.altitudeMeters);
    return withBranding({
      title: form.title.trim(),
      summary: optional(form.tourismSummary),
      audioLinks,
      transcripts: Object.keys(transcripts).length ? transcripts : undefined,
      gps: {
        latitude: Number(form.gps.latitude),
        longitude: Number(form.gps.longitude),
        altitudeMeters: altitudeMeters ? Number(altitudeMeters) : undefined,
      },
      historicalMedia: form.historicalMedia.filter((item) => item.url.trim()).map((item) => ({
        kind: item.kind,
        url: item.url.trim(),
        title: optional(item.title),
        caption: optional(item.caption),
        assetId: optional(item.assetId),
      })),
    });
  }

  if (form.purpose === "PDF") {
    const metadata = pairsToRecord(form.pdf.hostedAssetMetadata);
    return withBranding({
      title: form.title.trim(),
      fileUrl: form.pdf.fileUrl.trim(),
      fileName: form.pdf.fileName.trim(),
      mimeType: "application/pdf",
      fileSizeBytes: form.pdf.fileSizeBytes.trim() ? Number(form.pdf.fileSizeBytes) : undefined,
      assetId: optional(form.pdf.assetId),
      hostedAssetMetadata: metadata,
    });
  }

  return withBranding({
    url: form.paymentUrl.trim(),
    quickLink: true,
    qrPageBackground: form.profile.qrPageBackground,
    qrEyeColor: form.profile.qrEyeColor,
    qrFrame: form.profile.qrFrame,
    qrDots: form.profile.qrDots,
    qrLogoPlacement: form.profile.qrLogoPlacement,
  });
}
