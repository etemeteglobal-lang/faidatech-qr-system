"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";
import type { MutableRefObject, PointerEvent as ReactPointerEvent } from "react";
import LanguageSelector from "@/i18n/LanguageSelector";
import { useI18n } from "@/i18n/LocaleProvider";
import { localeMetadata } from "@/i18n/registry";
import type { CafeSettings, CafeSocialPreset } from "@/components/dashboard/wizard/cafe";
import { cafeSocialLabels, cafeSocialPresets } from "@/components/dashboard/wizard/cafe";
import { normalizeVCardSocialUrl, type VCardSocialPreset } from "@/components/dashboard/wizard/model";
import FaidatechLogo from "@/components/brand/FaidatechLogo";
import FaidatechSystemMark from "@/components/qr/FaidatechSystemMark";
import VCardIcon, { socialIconForPlatform } from "@/components/qr/VCardIcon";
import { colorContrastRatio, getReadableTextColor } from "@/lib/qr/brand-presentation";
import { useMenuLikes } from "./useMenuLikes";

type CafeItem = {
  id?: string | number;
  slug?: string;
  name: string;
  category: string;
  priceETB: string | number;
  type?: string;
  serviceGroup?: string;
  serviceType?: string;
  serviceCategory?: string;
  filterGroup?: string;
  filters?: string[];
  serviceFilters?: string[];
  pricingMode?: string;
  priceMode?: string;
  priceType?: string;
  priceLabel?: string;
  priceNote?: string;
  pricingNote?: string;
  quoteNote?: string;
  quoteOnly?: boolean;
  quoteRequired?: boolean;
  priceOnRequest?: boolean;
  priceFrom?: number;
  priceTo?: number;
  duration?: string;
  durationMinutes?: string | number;
  vehicle?: string;
  vehicleType?: string;
  vehicleTypes?: string[];
  warranty?: string;
  warrantyNote?: string;
  currency?: string;
  description?: string;
  imageUrl?: string;
  imageUrls?: string[];
  isAvailable?: boolean;
  dietaryTags?: string[];
  originTags?: string[];
  moodTags?: string[];
  modifiers?: { group: string; options: string[] }[];
  dynamicAttributes?: {
    filters?: string[];
    variants?: Record<string, string[]>;
    slots?: Record<string, string[]>;
    checklists?: Record<string, boolean>;
    depositIntent?: boolean;
    serviceGroup?: string;
    serviceType?: string;
    serviceCategory?: string;
    filterGroup?: string;
    serviceFilters?: string[];
    pricingMode?: string;
    priceMode?: string;
    priceType?: string;
    priceLabel?: string;
    priceNote?: string;
    pricingNote?: string;
    quoteNote?: string;
    quoteOnly?: boolean;
    quoteRequired?: boolean;
    priceOnRequest?: boolean;
    priceFrom?: number;
    priceTo?: number;
    duration?: string;
    durationMinutes?: string | number;
    vehicle?: string;
    vehicleType?: string;
    vehicleTypes?: string[];
    warranty?: string;
    warrantyNote?: string;
  };
};

type Props = {
  title: string;
  description: string;
  brandName: string;
  logoUrl: string;
  accentColor: string;
  cafe: CafeSettings;
  items: CafeItem[];
  preview?: boolean;
  shareUrl?: string;
  publicHeroTall?: boolean;
  /** Sector labels for the shared shell. Defaults preserve the cafe wording exactly. */
  shellLabels?: {
    menuLabel?: string;
    ctaLabel?: string;
    orderLabel?: string;
    pickupLabel?: string;
    callLabel?: string;
    statusLabel?: string;
    statusText?: string;
    communityLabel?: string;
    menuTitle?: string;
    menuEyebrow?: string;
    contactTitle?: string;
    orderSheetTitle?: string;
    /** Non-food sectors: item/order-sheet/drawer wording + action mode. */
    itemName?: string;
    itemEmpty?: string;
    categoriesEmpty?: string;
    addLabel?: string;
    drawerLabel?: string;
    navLabel?: string;
    categoriesLabel?: string;
    closeLabel?: string;
    tableLabel?: string;
    sharedLabel?: string;
    sharedNote?: string;
    cartEmpty?: string;
    paymentLabel?: string;
    confirmLabel?: string;
    payLabel?: string;
    againLabel?: string;
    heroLabel?: string;
    socialLabel?: string;
    promoLabel?: string;
    eventFallback?: string;
    brandFallback?: string;
    modeLabel?: string;
    filterLabel?: string;
    actionMode?: "order" | "inquiry";
    retail?: boolean;
    beautyActionLabel?: string;
    beauty?: boolean;
    hospitality?: boolean;
    services?: boolean;
    serviceGroup?: "services" | "custom";
    serviceSectorId?: string;
    inquiryNote?: string;
    inquiryConfirmLabel?: string;
  };
};

type VisitorTheme = "light" | "dark";
const PUBLIC_THEME_KEY = "faidatech.public-visitor-theme.v1";
const CAFE_TASTE_KEY = "faidatech.cafe-taste-memory.v1";
const RETAIL_SAVED_ITEMS_KEY = "faidatech.retail-saved-items.v1";

function dishPhotos(item: CafeItem): string[] {
  return [...new Set((item.imageUrls?.length ? item.imageUrls : item.imageUrl ? [item.imageUrl] : []).filter((url) => typeof url === "string" && url.trim()).map((url) => url.trim()))].slice(0, 3);
}

function dishLikeKeyHash(text: string): string {
  let hash = 5381;
  for (let index = 0; index < text.length; index += 1) hash = ((hash << 5) + hash + text.charCodeAt(index)) >>> 0;
  return hash.toString(36);
}

function dishLikeKey(item: CafeItem): string {
  return JSON.stringify([item.category.trim().toLocaleLowerCase(), item.name.trim().toLocaleLowerCase(), String(item.priceETB), (item.currency || "ETB").toUpperCase(), dishPhotos(item).map(dishLikeKeyHash)]);
}

function retailItemKey(item: CafeItem): string {
  return dishLikeKeyHash(dishLikeKey(item));
}

const retailColorSwatches: Record<string, string> = {
  black: "#111827", charcoal: "#36454F", charcoalgrey: "#36454F", charcoalgray: "#36454F", graphite: "#383838", gunmetal: "#2A3439",
  white: "#F8FAFC", ivory: "#FFFFF0", cream: "#FFFDD0", offwhite: "#FAF9F6", red: "#DC2626", burgundy: "#800020",
  navy: "#000080", navyblue: "#000080", emerald: "#047857",
  emeraldgreen: "#047857", forestgreen: "#228B22", olive: "#667C00", sage: "#9CAF88", sagegreen: "#9CAF88", mint: "#98FF98", brown: "#92400E", tan: "#D2B48C", beige: "#D6C3A5", nude: "#E3BC9A", natural: "#D6C3A5", champagne: "#F7E7CE",
  rosegold: "#B76E79", copper: "#B87333", bronze: "#CD7F32", slate: "#64748B", taupe: "#483C32", mocha: "#6F4E37",
  blush: "#DE8C9D", lavender: "#E6E6FA", lilac: "#C8A2C8", plum: "#8E4585", mauve: "#E0B0FF", rust: "#B7410E", mustard: "#C9A227", khaki: "#C3B091",
  turquoise: "#14B8A6", creamwhite: "#FFFDD0", multicolor: "#7C3AED", clear: "#F8FAFC",
};

const cssNamedColors = new Set(`aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgrey darkgreen darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray grey green greenyellow honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgrey lightgreen lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen`.split(" "));

function retailColorSwatch(color: string): string {
  const value = color.trim();
  if (/^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(value)) return value;
  if (/^(?:rgb|hsl)a?\([\d.%\s,/+-]+\)$/i.test(value)) return value;
  const key = value.toLowerCase().replace(/[^a-z]/g, "");
  if (cssNamedColors.has(key)) return key;
  return retailColorSwatches[key] ?? "#A8A29E";
}

function retailItemColors(item: CafeItem): string[] {
  const variants = item.dynamicAttributes?.variants ?? {};
  const values = [variants.color, variants.Color, variants.colour, variants.Colour].flatMap((list) => list ?? []);
  const seen = new Set<string>();
  return values.flatMap((entry) => entry.split(",").map((color) => color.trim()).filter((color) => {
    const key = color.toLocaleLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }));
}

const safeStringArray = (value: unknown): string[] => Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string") : [];
const safeStringArrayRecord = (value: unknown): Record<string, string[]> => value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, safeStringArray(entry)])) : {};

function normalizePreviewItems(value: unknown): CafeItem[] {
  if (!Array.isArray(value)) return [];
  return value.map((entry) => {
    const item = entry && typeof entry === "object" ? entry as Partial<CafeItem> : {};
    const dynamic = item.dynamicAttributes && typeof item.dynamicAttributes === "object" ? item.dynamicAttributes : {};
    const modifiers = Array.isArray(item.modifiers) ? item.modifiers.map((modifier) => ({ ...modifier, group: typeof modifier.group === "string" ? modifier.group : "", options: safeStringArray(modifier.options) })) : [];
    return { ...item, name: typeof item.name === "string" ? item.name : "", category: typeof item.category === "string" ? item.category : "", priceETB: typeof item.priceETB === "string" || typeof item.priceETB === "number" ? item.priceETB : "", description: typeof item.description === "string" ? item.description : "", imageUrls: safeStringArray(item.imageUrls), dietaryTags: safeStringArray(item.dietaryTags), originTags: safeStringArray(item.originTags), moodTags: safeStringArray(item.moodTags), modifiers, dynamicAttributes: { ...dynamic, filters: safeStringArray(dynamic.filters), variants: safeStringArrayRecord(dynamic.variants), slots: safeStringArrayRecord(dynamic.slots), checklists: dynamic.checklists && typeof dynamic.checklists === "object" ? Object.fromEntries(Object.entries(dynamic.checklists).map(([key, checked]) => [key, checked === true])) : {} } };
  });
}

function normalizePreviewCafe(cafe: CafeSettings): CafeSettings {
  const source = cafe && typeof cafe === "object" ? cafe : ({} as CafeSettings);
  return { ...source, styleTags: safeStringArray(source.styleTags), vibeTags: safeStringArray(source.vibeTags), moodFilters: safeStringArray(source.moodFilters), categoryOrder: safeStringArray(source.categoryOrder), socialLinks: Array.isArray(source.socialLinks) ? source.socialLinks : [], customSocialLinks: Array.isArray(source.customSocialLinks) ? source.customSocialLinks : [], paymentMethods: Array.isArray(source.paymentMethods) ? source.paymentMethods : [], promoBanners: Array.isArray(source.promoBanners) ? source.promoBanners : [], communityCards: Array.isArray(source.communityCards) ? source.communityCards : [] };
}

function DishPhotoGallery({ name, urls, compact = false, fill = false, showControls = true, itemLabel = "Dish" }: { name: string; urls: string[]; compact?: boolean; fill?: boolean; showControls?: boolean; itemLabel?: string }) {
  const [activePhoto, setActivePhoto] = useState(0);
  useEffect(() => {
    setActivePhoto((current) => urls.length ? current % urls.length : 0);
    if (urls.length < 2) return;
    const timer = window.setInterval(() => setActivePhoto((current) => (current + 1) % urls.length), 4200);
    return () => window.clearInterval(timer);
  }, [urls.length]);

  if (!urls.length) return null;
  return <div className={`overflow-hidden bg-stone-100 ${fill ? "absolute inset-0 h-full w-full" : `relative ${compact ? "h-20 w-20 shrink-0 self-stretch sm:h-20" : "h-52 w-full sm:h-44"}`}`} aria-label={`${name || itemLabel} photos`}>
    {urls.map((url, index) => <img key={`${url}-${index}`} src={url} alt={index === activePhoto ? `${name || itemLabel} photo ${index + 1} of ${urls.length}` : ""} aria-hidden={index !== activePhoto} className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-in-out ${index === activePhoto ? "opacity-100" : "opacity-0"}`} />)}
    {urls.length > 1 && showControls ? <>
      <button type="button" onClick={() => setActivePhoto((current) => (current - 1 + urls.length) % urls.length)} aria-label={`Previous ${itemLabel.toLowerCase()} photo`} className="absolute left-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-lg font-bold text-white shadow">‹</button>
      <button type="button" onClick={() => setActivePhoto((current) => (current + 1) % urls.length)} aria-label={`Next ${itemLabel.toLowerCase()} photo`} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-lg font-bold text-white shadow">›</button>
      <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-1 text-[9px] font-semibold text-white" aria-live="polite">{activePhoto + 1} / {urls.length}</span>
    </> : null}
  </div>;
}

function safeInk(preferred: string, background: string): string {
  if (/^#[\da-f]{6}$/i.test(preferred) && colorContrastRatio(preferred, background) >= 4.5) return preferred;
  const suggested = getReadableTextColor(background);
  if (colorContrastRatio(suggested, background) >= 4.5) return suggested;
  return colorContrastRatio("#000000", background) >= 4.5 ? "#000000" : "#FFFFFF";
}

function RetailProductGrid({ items: rawItems, preview, currencyPrice, effectiveAccent, effectivePrimary, primaryInk, surface, cardSurface, surfaceInk, cardInk, theme, layout, shareUrl, pageTitle, activeCategory, categories, activeCategoryIndex, categorySlideWidth, categoryDragOffset, categoryDragging, suppressSlideClick, onSwipeStart, onSwipeMove, onSwipeFinish, onSwipeCancel, onAdd }: {
  items: CafeItem[]; preview: boolean; currencyPrice: (item: CafeItem) => string;
  effectiveAccent: string; effectivePrimary: string; primaryInk: string; surface: string; cardSurface: string;
  surfaceInk: string; cardInk: string; theme: VisitorTheme; layout: "grid" | "list"; shareUrl?: string; pageTitle: string;
  activeCategory: string; categories: string[]; activeCategoryIndex: number; categorySlideWidth: number; categoryDragOffset: number; categoryDragging: boolean;
  suppressSlideClick: MutableRefObject<boolean>;
  onSwipeStart: (event: ReactPointerEvent<HTMLDivElement>) => void; onSwipeMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onSwipeFinish: (event: ReactPointerEvent<HTMLDivElement>) => void; onSwipeCancel: () => void;
  onAdd: (item: CafeItem, quantity: number) => void;
}) {
  const items = normalizePreviewItems(rawItems);
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [selectedItem, setSelectedItem] = useState<CafeItem | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [fitMessage, setFitMessage] = useState("");
  const [savedItemKeys, setSavedItemKeys] = useState<Set<string>>(() => new Set());
  const [savedLoaded, setSavedLoaded] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const storageScope = preview ? `preview-${dishLikeKeyHash(pageTitle)}` : typeof window === "undefined" ? "public" : new URL(shareUrl || window.location.href, window.location.origin).pathname;
  const savedStorageKey = `${RETAIL_SAVED_ITEMS_KEY}:${storageScope}`;
  const allTokens = useMemo(() => items.flatMap((item) => [
    ...(item.dynamicAttributes?.filters ?? []), ...(item.originTags ?? []), ...(item.moodTags ?? []), ...(item.dietaryTags ?? []),
    ...Object.values(item.dynamicAttributes?.variants ?? {}).flat(), ...Object.values(item.dynamicAttributes?.slots ?? {}).flat(),
  ]).map((token) => token.trim()).filter(Boolean), [items]);
  const unique = (values: string[]) => [...new Set(values.map((value) => value.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const itemTokens = (item: CafeItem) => [
    ...(item.dynamicAttributes?.filters ?? []), ...(item.originTags ?? []), ...(item.moodTags ?? []), ...(item.dietaryTags ?? []),
    ...Object.values(item.dynamicAttributes?.variants ?? {}).flat(), ...Object.values(item.dynamicAttributes?.slots ?? {}).flat(),
  ];
  const tokenMatches = (item: CafeItem, value: string) => itemTokens(item).some((token) => token.toLowerCase() === value.toLowerCase());
  const audience = unique(allTokens.filter((token) => /women|men|unisex|kids|adult|teen|gender|female|male/i.test(token)));
  const sizes = unique(items.flatMap((item) => item.dynamicAttributes?.variants?.size ?? item.dynamicAttributes?.variants?.Size ?? []));
  const materials = unique(items.flatMap((item) => item.dynamicAttributes?.variants?.material ?? item.dynamicAttributes?.variants?.Material ?? []));
  const packSizes = unique(items.flatMap((item) => item.dynamicAttributes?.slots?.packSize ?? []));
  const editions = unique(items.flatMap((item) => item.dynamicAttributes?.slots?.edition ?? []));
  const conditions = unique(items.flatMap((item) => item.dynamicAttributes?.slots?.condition ?? []));
  const badges = unique(allTokens.filter((token) => /new|best.?seller|limited|sale/i.test(token)));
  const filterGroups: [string, string[]][] = [
    ...(audience.length ? [["Audience", audience] as [string, string[]]] : []),
    ...(sizes.length ? [["Size", sizes] as [string, string[]]] : []),
    ...(materials.length ? [["Material", materials] as [string, string[]]] : []),
    ...(packSizes.length ? [["Pack size", packSizes] as [string, string[]]] : []),
    ...(editions.length ? [["Edition", editions] as [string, string[]]] : []),
    ...(conditions.length ? [["Condition", conditions] as [string, string[]]] : []),
    ...(badges.length ? [["Highlights", badges] as [string, string[]]] : []),
  ];
  const filteredForCategory = (category: string) => items.filter((item) =>
    (!category || item.category.trim() === category) &&
    (!savedOnly || savedItemKeys.has(retailItemKey(item))) &&
    Object.values(activeFilters).every((value) => !value || tokenMatches(item, value))
  );
  const filteredItems = filteredForCategory(activeCategory);
  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(savedStorageKey) || "[]") as unknown;
      setSavedItemKeys(new Set(Array.isArray(stored) ? stored.filter((key): key is string => typeof key === "string") : []));
    } catch { setSavedItemKeys(new Set()); } finally { setSavedLoaded(true); }
    const syncSaved = (event: StorageEvent) => {
      if (event.key !== savedStorageKey) return;
      try {
        const stored = JSON.parse(event.newValue || "[]") as unknown;
        setSavedItemKeys(new Set(Array.isArray(stored) ? stored.filter((key): key is string => typeof key === "string") : []));
      } catch { setSavedItemKeys(new Set()); }
    };
    window.addEventListener("storage", syncSaved);
    return () => window.removeEventListener("storage", syncSaved);
  }, [savedStorageKey]);
  const toggleSaved = (key: string) => setSavedItemKeys((current) => {
    const next = new Set(current);
    if (next.has(key)) next.delete(key); else next.add(key);
    try { window.localStorage.setItem(savedStorageKey, JSON.stringify([...next])); } catch { /* saved for this page session when storage is unavailable */ }
    return next;
  });
  const openDetails = (item: CafeItem) => {
    const variants = item.dynamicAttributes?.variants ?? {};
    setSelectedItem(item);
    setSelectedPhotoIndex(0);
    setIsLightboxOpen(false);
    setSelectedColor(retailItemColors(item)[0] ?? "");
    setSelectedSize((variants.size ?? variants.Size ?? [])[0] ?? "");
    setQuantity(1);
    setFitMessage("");
  };
  const closeDetails = () => {
    setIsLightboxOpen(false);
    setSelectedItem(null);
    if (!preview) {
      const url = new URL(window.location.href);
      url.searchParams.delete("product");
      window.history.replaceState(window.history.state, "", url.toString());
    }
  };
  useEffect(() => {
    if (preview) return;
    const linkedKey = new URLSearchParams(window.location.search).get("product");
    if (!linkedKey) return;
    const linkedItem = items.find((item) => retailItemKey(item) === linkedKey);
    if (linkedItem) openDetails(linkedItem);
  }, [preview, rawItems]);
  useEffect(() => {
    if (!selectedItem || dishPhotos(selectedItem).length < 2) return;
    const timer = window.setInterval(() => setSelectedPhotoIndex((current) => (current + 1) % dishPhotos(selectedItem).length), 4200);
    return () => window.clearInterval(timer);
  }, [selectedItem]);
  const shareItem = async (item: CafeItem) => {
    const text = `${item.name} — ${currencyPrice(item)}`;
    const url = new URL(shareUrl || window.location.href, window.location.origin);
    url.searchParams.set("product", retailItemKey(item));
    let imageFile: File | undefined;
    const imageUrl = dishPhotos(item)[0];
    if (imageUrl) {
      try {
        const response = await fetch(imageUrl);
        if (response.ok) {
          const blob = await response.blob();
          const extension = blob.type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
          imageFile = new File([blob], `${item.name.trim().replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "product"}.${extension}`, { type: blob.type || "image/jpeg" });
        }
      } catch { /* share the direct product link if the image is not fetchable */ }
    }
    try {
      if (navigator.share) {
        const files = imageFile ? [imageFile] : [];
        const includeImage = files.length > 0 && typeof navigator.canShare === "function" && navigator.canShare({ files });
        await navigator.share({ title: item.name, text, url: url.toString(), ...(includeImage ? { files } : {}) });
      } else if (navigator.clipboard) await navigator.clipboard.writeText(`${text}\n${url.toString()}`);
    } catch {
      try { await navigator.clipboard?.writeText(`${text}\n${url.toString()}`); } catch { /* browser sharing and clipboard are both unavailable */ }
    }
  };
  const selectedVariants = selectedItem?.dynamicAttributes?.variants ?? {};
  const selectedColors = selectedItem ? retailItemColors(selectedItem) : [];
  const selectedSizes = selectedVariants.size ?? selectedVariants.Size ?? [];
  const selectedPhotos = selectedItem ? dishPhotos(selectedItem) : [];
  const retailLine = theme === "dark" ? "#454740" : `${effectiveAccent}55`;
  const detailAttributes = selectedItem ? [
    ...Object.entries(selectedVariants), ...Object.entries(selectedItem.dynamicAttributes?.slots ?? {}),
  ].flatMap(([key, values]) => values.length ? [{ label: key.replace(/([A-Z])/g, " $1").replace(/[_-]/g, " ").replace(/^./, (letter) => letter.toUpperCase()), value: values.join(" · ") }] : []) : [];

  return <>
    <div className="mb-3 min-w-0 rounded-2xl border p-3 shadow-sm" style={{ backgroundColor: surface, borderColor: retailLine, color: surfaceInk }}>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[10px] font-bold uppercase tracking-[0.18em]">Refine collection</p><span className="text-[10px] opacity-75">{filteredItems.length} products</span></div>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Retail collection view"><button type="button" aria-pressed={!savedOnly} onClick={() => setSavedOnly(false)} className="rounded-full border px-3 py-1.5 text-[9px] font-bold" style={!savedOnly ? { backgroundColor: effectivePrimary, borderColor: effectivePrimary, color: primaryInk } : { backgroundColor: cardSurface, borderColor: retailLine, color: cardInk }}>All products</button><button type="button" aria-pressed={savedOnly} onClick={() => setSavedOnly(true)} className="rounded-full border px-3 py-1.5 text-[9px] font-bold" style={savedOnly ? { backgroundColor: effectivePrimary, borderColor: effectivePrimary, color: primaryInk } : { backgroundColor: cardSurface, borderColor: retailLine, color: cardInk }}>Saved · {savedItemKeys.size}</button></div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {filterGroups.map(([label, options]) => <label key={label} className="flex items-center gap-1 rounded-full border px-2 py-1 text-[9px] font-semibold" style={{ backgroundColor: cardSurface, borderColor: retailLine, color: cardInk }}><span>{label}</span><select aria-label={`Filter by ${label}`} value={activeFilters[label] ?? ""} onChange={(event) => setActiveFilters((current) => ({ ...current, [label]: event.target.value }))} className="max-w-28 bg-transparent text-[9px] font-bold outline-none"><option value="">All</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>)}
        {Object.values(activeFilters).some(Boolean) ? <button type="button" onClick={() => setActiveFilters({})} className="rounded-full px-2 py-1 text-[9px] font-bold text-[#6c5840] underline">Clear filters</button> : null}
      </div>
    </div>
    <div className="mt-2 min-w-0 overflow-hidden [touch-action:pan-y]" role="tabpanel" aria-label={`${activeCategory || "Collection"} products`} onPointerDown={onSwipeStart} onPointerMove={onSwipeMove} onPointerUp={onSwipeFinish} onPointerCancel={onSwipeCancel} onClickCapture={(event) => { if (suppressSlideClick.current) { event.preventDefault(); event.stopPropagation(); suppressSlideClick.current = false; } }}>
      <div className="flex" style={{ width: `${categories.length * 100}%`, transform: `translate3d(calc(-${activeCategoryIndex * categorySlideWidth}% + ${categoryDragOffset}px), 0, 0)`, transition: categoryDragging ? "none" : "transform 380ms cubic-bezier(0.22, 0.61, 0.36, 1)" }}>
        {categories.map((category, categoryIndex) => {
          const categoryItems = filteredForCategory(category);
          const isActiveSlide = categoryIndex === activeCategoryIndex;
          return <div key={category || "uncategorized-retail"} aria-hidden={!isActiveSlide} inert={!isActiveSlide} className="min-w-0 shrink-0" style={{ width: `${categorySlideWidth}%` }}>
            <div className={`min-w-0 ${layout === "list" ? "space-y-2.5" : "grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3"}`}>
              {categoryItems.map((item) => {
                const likeKey = dishLikeKey(item);
                const photos = dishPhotos(item);
                const swatches = retailItemColors(item);
                const tokens = [...(item.dynamicAttributes?.filters ?? []), ...(item.originTags ?? []), ...(item.moodTags ?? [])];
                const isNew = tokens.some((token) => /^new/i.test(token));
                const isBest = tokens.some((token) => /best.?seller/i.test(token));
                const lowStock = tokens.some((token) => /low stock|last few|limited/i.test(token));
                return <article key={likeKey} className={`min-w-0 overflow-hidden rounded-2xl border shadow-sm ${layout === "list" ? "flex items-stretch" : ""}`} style={{ backgroundColor: cardSurface, borderColor: retailLine, color: cardInk }}>
                  <button type="button" onClick={() => openDetails(item)} className={`min-w-0 text-left ${layout === "list" ? "flex flex-1 items-stretch" : "block w-full"}`}>
                    <div className={`relative overflow-hidden ${layout === "list" ? "h-24 w-24 shrink-0 self-stretch sm:h-28 sm:w-28" : "aspect-[4/5] w-full"}`} style={{ backgroundColor: surface }}>{photos.length ? <DishPhotoGallery name={item.name} urls={photos} fill showControls={false} itemLabel="Product" /> : <div className="grid h-full place-items-center px-1 text-center text-[10px] font-semibold" style={{ color: surfaceInk }}>Product photo</div>}<div className="absolute left-2 top-2 flex max-w-[calc(100%-1rem)] flex-wrap gap-1">{isNew ? <span className="rounded-full bg-emerald-100 px-2 py-1 text-[8px] font-bold text-emerald-900">NEW</span> : null}{isBest ? <span className="rounded-full bg-slate-900/90 px-2 py-1 text-[8px] font-bold text-white">BESTSELLER</span> : null}{lowStock ? <span className="rounded-full bg-amber-100 px-2 py-1 text-[8px] font-bold text-amber-900">LOW STOCK</span> : null}</div></div>
                    <div className={`min-w-0 ${layout === "list" ? "flex-1 p-2.5" : "p-2.5"}`}><p className="text-[8px] font-bold uppercase tracking-[0.15em] opacity-75">{item.category || "Collection"}</p><h3 className="mt-1 line-clamp-2 min-h-9 break-words text-xs font-semibold">{item.name || "Product"}</h3><p className="mt-1 text-xs font-bold" style={{ color: effectivePrimary }}>{currencyPrice(item)}</p>{swatches.length ? <div className="mt-2 flex items-center gap-1" aria-label={`${swatches.length} color options`}>{swatches.slice(0, 4).map((color) => <span key={color.toLowerCase()} title={color} className="h-3.5 w-3.5 rounded-full border border-black/15" style={{ backgroundColor: retailColorSwatch(color) }} />)}{swatches.length > 4 ? <span className="text-[8px] opacity-75">+{swatches.length - 4}</span> : null}</div> : null}{item.isAvailable === false ? <span className="mt-1 inline-flex rounded-full px-2 py-1 text-[8px] font-semibold" style={{ backgroundColor: surface, color: surfaceInk }}>Unavailable</span> : null}</div>
                  </button>
                  <div className={`flex items-center justify-between gap-1 border-t px-2.5 py-2 ${layout === "list" ? "flex-col border-l border-t-0 sm:flex-row" : ""}`} style={{ borderColor: retailLine }}><button type="button" aria-pressed={savedItemKeys.has(retailItemKey(item))} disabled={!savedLoaded} onClick={() => toggleSaved(retailItemKey(item))} className="rounded-full border px-2 py-1 text-[9px] font-bold" style={{ borderColor: retailLine, color: cardInk }}>{savedItemKeys.has(retailItemKey(item)) ? "♥ Saved" : "♡ Save"}</button><button type="button" onClick={() => void shareItem(item)} className="rounded-full border px-2 py-1 text-[9px] font-bold" style={{ borderColor: retailLine, color: cardInk }}>Share</button></div>
                </article>;
              })}
            </div>
            {!categoryItems.length && isActiveSlide ? <div className="rounded-xl border border-dashed p-5 text-center text-xs" style={{ borderColor: retailLine, color: surfaceInk }}>No products match these filters.</div> : null}
          </div>;
        })}
      </div>
    </div>
    {selectedItem && typeof document !== "undefined" ? createPortal(<div className="fixed inset-0 z-[250] flex items-end justify-center bg-black/65 backdrop-blur-[2px] sm:items-center sm:p-4" role="presentation" onClick={closeDetails}>
      <section role="dialog" aria-modal="true" aria-label={`${selectedItem.name} product details`} onClick={(event) => event.stopPropagation()} className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[28px] border p-5 shadow-2xl sm:rounded-[28px]" style={{ backgroundColor: cardSurface, borderColor: retailLine, color: cardInk }}>
        <div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.2em] opacity-70">Product details</p><h2 className="mt-1 text-xl font-semibold">{selectedItem.name || "Product"}</h2><p className="mt-1 text-sm font-bold" style={{ color: effectivePrimary }}>{currencyPrice(selectedItem)}</p></div><button type="button" onClick={closeDetails} aria-label="Close product details" className="grid h-9 w-9 place-items-center rounded-full border text-lg" style={{ backgroundColor: surface, borderColor: retailLine, color: surfaceInk }}>×</button></div>
        {selectedPhotos.length ? <div className="relative mt-4 h-56 overflow-hidden rounded-2xl border bg-slate-100 sm:h-72" style={{ borderColor: retailLine, backgroundColor: surface }}><button type="button" onClick={() => setIsLightboxOpen(true)} aria-label="Open product photo full screen" className="absolute inset-0 flex h-full w-full cursor-zoom-in items-center justify-center"><img src={selectedPhotos[selectedPhotoIndex % selectedPhotos.length]} alt={`${selectedItem.name} photo ${selectedPhotoIndex + 1} of ${selectedPhotos.length}`} className="h-full w-full object-contain object-center" /></button>{selectedPhotos.length > 1 ? <><button type="button" aria-label="Previous product photo" onClick={() => setSelectedPhotoIndex((current) => (current - 1 + selectedPhotos.length) % selectedPhotos.length)} className="absolute left-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-2xl text-white">‹</button><button type="button" aria-label="Next product photo" onClick={() => setSelectedPhotoIndex((current) => (current + 1) % selectedPhotos.length)} className="absolute right-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-2xl text-white">›</button><span className="absolute bottom-2 right-2 z-10 rounded-full bg-black/65 px-2.5 py-1 text-[9px] font-bold text-white">{selectedPhotoIndex + 1} / {selectedPhotos.length}</span></> : null}</div> : null}
        {selectedItem.category ? <span className="mt-4 inline-flex rounded-full border px-3 py-1 text-[9px] font-semibold" style={{ backgroundColor: surface, borderColor: retailLine, color: surfaceInk }}>{selectedItem.category}</span> : null}
        {selectedItem.description ? <p className="mt-3 whitespace-pre-wrap text-sm leading-6 opacity-85">{selectedItem.description}</p> : null}
        {detailAttributes.length ? <dl className="mt-4 grid grid-cols-2 gap-2">{detailAttributes.map((attribute) => <div key={attribute.label} className="rounded-xl border p-3" style={{ backgroundColor: surface, borderColor: retailLine }}><dt className="text-[9px] font-bold uppercase tracking-wide opacity-70">{attribute.label}</dt><dd className="mt-1 break-words text-xs font-semibold">{attribute.value}</dd></div>)}</dl> : null}
        {selectedColors.length ? <fieldset className="mt-4"><legend className="text-[10px] font-bold uppercase tracking-wide">Color</legend><div className="mt-2 flex flex-wrap gap-2">{selectedColors.map((color) => { const isSelected = selectedColor.toLowerCase() === color.toLowerCase(); return <button key={color.toLowerCase()} type="button" aria-pressed={isSelected} onClick={() => setSelectedColor(color)} className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold ${isSelected ? "ring-2 ring-slate-900 ring-offset-1" : ""}`} style={{ backgroundColor: cardSurface, borderColor: isSelected ? retailColorSwatch(color) : retailLine, color: cardInk }}><span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: retailColorSwatch(color) }} />{color}{isSelected ? <span aria-hidden="true" className="ml-0.5 text-[9px]">✓</span> : null}</button>; })}</div></fieldset> : null}
        {selectedSizes.length ? <fieldset className="mt-4"><legend className="text-[10px] font-bold uppercase tracking-wide">Size</legend><div className="mt-2 flex flex-wrap gap-2">{selectedSizes.map((size) => <button key={size} type="button" aria-pressed={selectedSize === size} onClick={() => setSelectedSize(size)} className="rounded-lg border px-3 py-2 text-[10px] font-bold" style={{ backgroundColor: selectedSize === size ? effectivePrimary : cardSurface, borderColor: retailLine, color: selectedSize === size ? primaryInk : cardInk }}>{size}</button>)}</div></fieldset> : null}
        <div className="mt-4 flex items-center justify-between rounded-xl border p-2.5" style={{ backgroundColor: surface, borderColor: retailLine }}><span className="text-xs font-semibold">Quantity</span><div className="flex items-center gap-3"><button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} aria-label="Decrease quantity" className="grid h-8 w-8 place-items-center rounded-full border" style={{ backgroundColor: cardSurface, borderColor: retailLine }}>−</button><span className="min-w-4 text-center text-sm font-bold">{quantity}</span><button type="button" onClick={() => setQuantity((current) => current + 1)} aria-label="Increase quantity" className="grid h-8 w-8 place-items-center rounded-full border" style={{ backgroundColor: cardSurface, borderColor: retailLine }}>+</button></div></div>
        <div className="mt-4 flex gap-2"><button type="button" onClick={() => { onAdd(selectedItem, quantity); closeDetails(); }} disabled={selectedItem.isAvailable === false} className="min-h-11 flex-1 rounded-xl px-4 text-xs font-bold disabled:opacity-50" style={{ backgroundColor: effectiveAccent, color: primaryInk }}>Add to Bag</button><button type="button" onClick={() => setFitMessage("Your product question is noted — the shop will follow up.")} className="min-h-11 rounded-xl border px-3 text-[10px] font-bold" style={{ backgroundColor: surface, borderColor: retailLine, color: surfaceInk }}>Ask about this product</button></div>
        {fitMessage ? <p role="status" className="mt-2 rounded-lg bg-emerald-50 p-2 text-[10px] font-semibold text-emerald-800">{fitMessage}</p> : null}
      </section>
    </div>, document.body) : null}
    {selectedItem && isLightboxOpen && selectedPhotos.length && typeof document !== "undefined" ? createPortal(<div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/95 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={`${selectedItem.name} full-screen photo`} onClick={() => setIsLightboxOpen(false)}>
      <button type="button" onClick={() => setIsLightboxOpen(false)} aria-label="Close full-screen photo" className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-3xl text-white shadow-lg backdrop-blur">×</button>
      <img src={selectedPhotos[selectedPhotoIndex % selectedPhotos.length]} alt={`${selectedItem.name} photo ${selectedPhotoIndex + 1} of ${selectedPhotos.length}`} onClick={(event) => event.stopPropagation()} className="max-h-full max-w-full object-contain object-center" />
      {selectedPhotos.length > 1 ? <><button type="button" aria-label="Previous product photo" onClick={(event) => { event.stopPropagation(); setSelectedPhotoIndex((current) => (current - 1 + selectedPhotos.length) % selectedPhotos.length); }} className="absolute left-3 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-3xl text-white shadow-lg backdrop-blur sm:left-6">‹</button><button type="button" aria-label="Next product photo" onClick={(event) => { event.stopPropagation(); setSelectedPhotoIndex((current) => (current + 1) % selectedPhotos.length); }} className="absolute right-3 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-3xl text-white shadow-lg backdrop-blur sm:right-6">›</button><span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-black/65 px-3 py-1.5 text-xs font-bold text-white">{selectedPhotoIndex + 1} / {selectedPhotos.length}</span></> : null}
    </div>, document.body) : null}
  </>;
}

function BeautyCardPhoto({ name, urls, onOpen, listView = false }: { name: string; urls: string[]; onOpen: () => void; listView?: boolean }) {
  const [activePhoto, setActivePhoto] = useState(0);
  useEffect(() => {
    setActivePhoto((current) => urls.length ? current % urls.length : 0);
    if (urls.length < 2) return;
    const timer = window.setInterval(() => setActivePhoto((current) => (current + 1) % urls.length), 3600);
    return () => window.clearInterval(timer);
  }, [urls.length]);
  return <button type="button" onClick={onOpen} className={`relative block overflow-hidden bg-stone-100 ${listView ? "min-h-28 h-full w-28 shrink-0" : "aspect-[4/3] w-full"}`} aria-label={`View ${name} details`}>
    {urls.length ? urls.map((url, index) => <img key={`${url}-${index}`} src={url} alt={index === activePhoto ? `${name} photo ${index + 1} of ${urls.length}` : ""} aria-hidden={index !== activePhoto} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${index === activePhoto ? "opacity-100" : "opacity-0"}`} />) : <span className="grid h-full place-items-center text-[10px] font-semibold text-rose-400">Service</span>}
  </button>;
}

function BeautyServiceGrid({ items: rawItems, currencyPrice, effectiveAccent, effectivePrimary, actionLabel, layout, activeCategory, searchQuery }: { items: CafeItem[]; currencyPrice: (item: CafeItem) => string; effectiveAccent: string; effectivePrimary: string; actionLabel: string; layout: "grid" | "list"; activeCategory: string; searchQuery: string }) {
  const items = normalizePreviewItems(rawItems);
  const [selected, setSelected] = useState<CafeItem | null>(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const detailPhotoPauseUntil = useRef(0);
  const [requestSent, setRequestSent] = useState(false);
  const [selectedStylist, setSelectedStylist] = useState("");
  const tokens = (item: CafeItem) => [...(item.dynamicAttributes?.filters ?? []), ...(item.moodTags ?? []), ...(item.originTags ?? [])].filter(Boolean);
  const normalizedSearch = searchQuery.trim().toLocaleLowerCase();
  const filtered = items.filter((item) => {
    const inCategory = !activeCategory || item.category.trim() === activeCategory;
    const searchable = [item.name, item.category, item.description, ...tokens(item)].join(" ").toLocaleLowerCase();
    return inCategory && (!normalizedSearch || searchable.includes(normalizedSearch));
  });
  const details = (item: CafeItem) => {
    const variants = item.dynamicAttributes?.variants ?? {};
    const slots = item.dynamicAttributes?.slots ?? {};
    const duration = slots.durationMinutes?.[0] ? `${slots.durationMinutes[0]} min` : variants.duration?.[0] ?? variants.Duration?.[0] ?? variants.programLength?.[0] ?? slots.duration?.[0] ?? tokens(item).find((token) => /\d+\s*(min|mins|minutes|hr|hour|week|session)/i.test(token)) ?? "By consultation";
    const specialists = safeStringArray(variants.stylist ?? variants.specialist ?? variants.Stylist ?? variants.Specialist);
    const included = [...new Set([...safeStringArray(slots.included), ...safeStringArray(slots.includes), ...safeStringArray(variants.included), ...safeStringArray(variants.includes), ...(item.modifiers ?? []).flatMap((modifier) => /include|benefit|feature|package/i.test(modifier.group) ? safeStringArray(modifier.options) : [])])];
    return { duration, specialists, included, photos: dishPhotos(item) };
  };
  const openDetails = (item: CafeItem) => { setSelected(item); setActivePhoto(0); setLightboxOpen(false); setRequestSent(false); setSelectedStylist(""); };
  const movePhoto = (delta: number) => { if (!selected) return; const photos = details(selected).photos; if (photos.length) { detailPhotoPauseUntil.current = Date.now() + 5000; setActivePhoto((current) => (current + delta + photos.length) % photos.length); } };
  useEffect(() => {
    if (!selected) return;
    const photos = dishPhotos(selected);
    if (photos.length < 2) return;
    const timer = window.setInterval(() => {
      if (Date.now() < detailPhotoPauseUntil.current) return;
      setActivePhoto((current) => (current + 1) % photos.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [selected]);
  useEffect(() => {
    if (!lightboxOpen || !selected) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxOpen(false);
      else if (event.key === "ArrowLeft") { const photos = dishPhotos(selected); if (photos.length) { detailPhotoPauseUntil.current = Date.now() + 5000; setActivePhoto((current) => (current - 1 + photos.length) % photos.length); } }
      else if (event.key === "ArrowRight") { const photos = dishPhotos(selected); if (photos.length) { detailPhotoPauseUntil.current = Date.now() + 5000; setActivePhoto((current) => (current + 1) % photos.length); } }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, selected]);
  return <>
    <div className={layout === "grid" ? "grid grid-cols-2 gap-2.5" : "space-y-2.5"} role="list" aria-label={`${activeCategory || "Beauty"} services`}>{filtered.map((item) => { const detail = details(item); return <article key={dishLikeKey(item)} role="listitem" className={`${layout === "list" ? "flex items-stretch" : ""} overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm`}>
      <BeautyCardPhoto name={item.name || "Service"} urls={detail.photos} onOpen={() => openDetails(item)} listView={layout === "list"} />
    <div className="min-w-0 flex-1 p-3"><button type="button" onClick={() => openDetails(item)} className="block w-full text-left"><h3 className="text-sm font-semibold text-stone-900">{item.name || "Service"}</h3><p className="mt-1 line-clamp-2 text-[10px] leading-4 text-stone-600">{item.description || "Select for full service details."}</p></button><div className="mt-2 flex flex-wrap items-center gap-1.5 text-[9px] font-semibold text-stone-500"><span className="rounded-full bg-stone-100 px-2 py-1">{detail.duration}</span><span className="rounded-full bg-rose-50 px-2 py-1 text-rose-800">{currencyPrice(item)}</span></div><button type="button" onClick={() => openDetails(item)} className="mt-3 min-h-9 w-full rounded-xl px-3 text-[10px] font-bold" style={{ backgroundColor: effectiveAccent, color: getReadableTextColor(effectiveAccent) }}>{actionLabel}</button></div>
    </article>; })}</div>
    {!filtered.length ? <div className="rounded-xl border border-dashed border-stone-300 p-5 text-center text-xs text-stone-500">No services match this filter.</div> : null}
    {selected && typeof document !== "undefined" ? createPortal((() => { const detail = details(selected); const photo = detail.photos.length ? detail.photos[activePhoto % detail.photos.length] : ""; return <div className="fixed inset-0 z-[250] flex items-end justify-center bg-slate-950/55 sm:items-center sm:p-4" role="presentation" onClick={() => setSelected(null)}><section role="dialog" aria-modal="true" aria-label={`${selected.name} service details`} onClick={(event) => event.stopPropagation()} className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]">
      <div className="min-h-0 flex-1 overflow-y-auto"><div className="relative h-56 bg-stone-100 sm:h-64">{photo ? <button type="button" onClick={() => setLightboxOpen(true)} aria-label="Open photo full screen" className="absolute inset-0 h-full w-full cursor-zoom-in"><img src={photo} alt={`${selected.name} photo ${activePhoto + 1}`} className="h-full w-full object-cover" /></button> : <div className="grid h-full place-items-center text-sm font-semibold text-stone-400">Service details</div>}{detail.photos.length > 1 ? <><button type="button" aria-label="Previous photo" onClick={() => movePhoto(-1)} className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-2xl font-semibold text-white">‹</button><button type="button" aria-label="Next photo" onClick={() => movePhoto(1)} className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-2xl font-semibold text-white">›</button><span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-white">{activePhoto + 1} / {detail.photos.length}</span></> : null}<button type="button" onClick={() => setSelected(null)} aria-label="Close service details" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-xl text-stone-800 shadow">×</button></div>
      <div className="p-5"><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-rose-800">Service details</p><h2 className="mt-1 text-xl font-semibold text-stone-900">{selected.name || "Service"}</h2><div className="mt-3 grid grid-cols-2 gap-2"><div className="rounded-xl bg-rose-50 p-3"><p className="text-[9px] font-bold uppercase tracking-wide text-rose-700">Price</p><p className="mt-1 text-base font-bold text-rose-950">{currencyPrice(selected)}</p></div><div className="rounded-xl bg-stone-100 p-3"><p className="text-[9px] font-bold uppercase tracking-wide text-stone-500">Duration</p><p className="mt-1 text-sm font-semibold text-stone-800">{detail.duration}</p></div></div><section className="mt-4"><h3 className="text-[10px] font-bold uppercase tracking-wide text-stone-500">Description</h3><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-stone-700">{selected.description || "Contact us for full service details."}</p></section>{detail.included.length ? <section className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3"><h3 className="text-[10px] font-bold uppercase tracking-wide text-emerald-900">Included items</h3><ul className="mt-2 space-y-1 text-xs text-emerald-950">{detail.included.map((entry) => <li key={entry}>• {entry}</li>)}</ul></section> : null}{detail.specialists.length ? <label className="mt-4 block text-[10px] font-bold uppercase tracking-wide text-stone-600">Choose stylist / specialist<select value={selectedStylist} onChange={(event) => setSelectedStylist(event.target.value)} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-3 text-sm font-normal text-stone-800"><option value="">Any available</option>{detail.specialists.map((specialist) => <option key={specialist} value={specialist}>{specialist}</option>)}</select></label> : null}<div className="mt-4 grid grid-cols-2 gap-2"><label className="text-[10px] font-bold uppercase tracking-wide text-stone-500">Preferred date<input type="date" className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-normal text-stone-800" /></label><label className="text-[10px] font-bold uppercase tracking-wide text-stone-500">Preferred time<input type="time" className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-normal text-stone-800" /></label></div></div></div>
      <div className="shrink-0 border-t border-stone-200 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"><button type="button" onClick={() => setRequestSent(true)} className="min-h-12 w-full rounded-xl text-xs font-bold" style={{ backgroundColor: effectiveAccent, color: getReadableTextColor(effectiveAccent) }}>{actionLabel}</button>{requestSent ? <p role="status" className="mt-2 text-center text-[10px] font-semibold text-emerald-800">Request noted — the salon will confirm availability.</p> : null}</div>
    </section></div>; })(), document.body) : null}
    {selected && lightboxOpen && details(selected).photos.length > 0 && typeof document !== "undefined" ? createPortal(<div className="fixed inset-0 z-[260] flex items-center justify-center bg-black/95 p-3 sm:p-6" role="presentation" onClick={() => setLightboxOpen(false)}><section role="dialog" aria-modal="true" aria-label={`${selected.name} photo viewer`} onClick={(event) => event.stopPropagation()} className="relative flex h-full w-full items-center justify-center"><img src={details(selected).photos[activePhoto % details(selected).photos.length]} alt={`${selected.name} full-screen photo ${activePhoto + 1}`} className="max-h-full max-w-full object-contain" /><button type="button" onClick={() => setLightboxOpen(false)} aria-label="Close photo viewer" className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-3xl text-white">×</button>{details(selected).photos.length > 1 ? <><button type="button" onClick={() => movePhoto(-1)} aria-label="Previous photo" className="absolute left-1 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-4xl text-white sm:left-4">‹</button><button type="button" onClick={() => movePhoto(1)} aria-label="Next photo" className="absolute right-1 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-4xl text-white sm:right-4">›</button></> : null}</section></div>, document.body) : null}
  </>;
}
function HospitalityPhotoFrame({ item, cardInk, surface, showCategory = true, className }: { item: CafeItem; cardInk: string; surface: string; showCategory?: boolean; className?: string }) {
  const photos = dishPhotos(item);
  const [activePhoto, setActivePhoto] = useState(0);
  const [interactionPaused, setInteractionPaused] = useState(false);
  useEffect(() => { setActivePhoto((current) => photos.length ? current % photos.length : 0); }, [photos.length]);
  useEffect(() => {
    if (photos.length < 2 || interactionPaused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActivePhoto((current) => (current + 1) % photos.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [photos.length, interactionPaused]);
  return <div className={`relative ${className ?? "aspect-[4/3] w-full"} overflow-hidden`} onMouseEnter={() => setInteractionPaused(true)} onMouseLeave={() => setInteractionPaused(false)} onTouchStart={() => setInteractionPaused(true)} onTouchEnd={() => setInteractionPaused(false)} onTouchCancel={() => setInteractionPaused(false)} style={{ backgroundColor: surface }}>
    {photos.length ? photos.map((photo, index) => <img key={`${photo}-${index}`} src={photo} alt={index === activePhoto ? `${item.name} photo ${index + 1} of ${photos.length}` : ""} aria-hidden={index !== activePhoto} className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ${index === activePhoto ? "opacity-100" : "opacity-0"}`} />) : <div className="absolute inset-0 grid place-items-center text-xs font-semibold" style={{ color: cardInk }}>Photos coming soon</div>}
    {showCategory && item.category ? <span className="absolute left-2 top-2 z-10 max-w-[calc(100%-1rem)] truncate rounded-full bg-black/55 px-2.5 py-1 text-[9px] font-semibold text-white">{item.category}</span> : null}
  </div>;
}

function HospitalityRoomGrid({ items: rawItems, currencyPrice, effectiveAccent, effectivePrimary, primaryInk, cafe: rawCafe, title, preview, categories, activeCategory, onSelectCategory, surface, cardSurface, surfaceInk, cardInk, contactHref, emailHref, shareUrl }: {
  items: CafeItem[]; currencyPrice: (item: CafeItem) => string; effectiveAccent: string; effectivePrimary: string; primaryInk: string;
  cafe: CafeSettings; title: string; preview: boolean; categories: string[]; activeCategory: string; onSelectCategory: (category: string) => void;
  surface: string; cardSurface: string; surfaceInk: string; cardInk: string; contactHref: string; emailHref: string; shareUrl?: string;
}) {
  const items = normalizePreviewItems(rawItems);
  const cafe = normalizePreviewCafe(rawCafe);
  const searchParams = useSearchParams();
  const linkedItemQuery = searchParams?.get("item") ?? "";
  const [selected, setSelected] = useState<CafeItem | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const handledDeepLink = useRef("");
  const categorySwipeStart = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const suppressSlideClick = useRef(false);
  const [categoryDragOffset, setCategoryDragOffset] = useState(0);
  const [categoryDragging, setCategoryDragging] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"all" | "available" | "saved">("all");
  const [savedKeys, setSavedKeys] = useState<string[]>([]);
  const [requestKeys, setRequestKeys] = useState<string[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const shareToastTimer = useRef<number | null>(null);
  const showShareToast = (message: string) => {
    if (shareToastTimer.current !== null) window.clearTimeout(shareToastTimer.current);
    setShareStatus(message);
    shareToastTimer.current = window.setTimeout(() => { setShareStatus(""); shareToastTimer.current = null; }, 3000);
  };
  useEffect(() => () => { if (shareToastTimer.current !== null) window.clearTimeout(shareToastTimer.current); }, []);
  const storageScope = preview ? `preview-${dishLikeKeyHash(title)}` : typeof window === "undefined" ? "public" : window.location.pathname;
  const savedStorageKey = `faidatech.hospitality.saved.v1:${storageScope}`;
  const requestStorageKey = `faidatech.hospitality.request.v1:${storageScope}`;
  const slideCategories = categories.length ? categories : [""];
  const activeSlideIndex = Math.max(0, slideCategories.indexOf(activeCategory));
  const categorySlideWidth = 100 / slideCategories.length;
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(savedStorageKey) || "[]") as unknown;
      const requests = JSON.parse(window.localStorage.getItem(requestStorageKey) || "[]") as unknown;
      setSavedKeys(Array.isArray(saved) ? saved.filter((key): key is string => typeof key === "string") : []);
      setRequestKeys(Array.isArray(requests) ? requests.filter((key): key is string => typeof key === "string") : []);
    } catch { setSavedKeys([]); setRequestKeys([]); } finally { setStorageReady(true); }
  }, [savedStorageKey, requestStorageKey]);
  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(savedStorageKey, JSON.stringify(savedKeys));
      window.localStorage.setItem(requestStorageKey, JSON.stringify(requestKeys));
    } catch { /* Keep current Hospitality selections for this visit if storage is unavailable. */ }
  }, [savedKeys, requestKeys, storageReady, savedStorageKey, requestStorageKey]);
  const keyOf = (item: CafeItem) => retailItemKey(item);
  const deepLinkId = (item: CafeItem) => {
    const id = item.id === undefined || item.id === null ? "" : String(item.id).trim();
    const slug = typeof item.slug === "string" ? item.slug.trim() : "";
    return id || slug || keyOf(item);
  };
  const findDeepLinkedItem = (linkedId: string) => items.find((item) => {
    const itemId = item.id === undefined || item.id === null ? "" : String(item.id).trim();
    const itemSlug = typeof item.slug === "string" ? item.slug.trim() : "";
    return itemId === linkedId || itemSlug === linkedId || itemSlug.toLocaleLowerCase() === linkedId.toLocaleLowerCase() || deepLinkId(item) === linkedId || keyOf(item) === linkedId;
  });
  const requestedItems = items.filter((item) => requestKeys.includes(keyOf(item)));
  const filteredForCategory = (category: string) => items.filter((item) => (!category || item.category.trim() === category) && (activeFilter !== "available" || item.isAvailable !== false) && (activeFilter !== "saved" || savedKeys.includes(keyOf(item))));
  const unique = (values: string[]) => {
    const seen = new Set<string>();
    return values.map((value) => value.trim()).filter((value) => {
      const key = value.toLocaleLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };
  const itemDetails = (item: CafeItem) => {
    const variants = item.dynamicAttributes?.variants ?? {};
    const slots = item.dynamicAttributes?.slots ?? {};
    const first = (source: Record<string, string[]>, keys: string[]) => keys.map((key) => source[key]?.[0]?.trim()).find((value) => Boolean(value)) ?? "";
    const unitType = first(variants, ["unitType", "roomType", "bedType", "bed", "type"]);
    const capacity = first(variants, ["capacity", "guests", "seats", "attendees"]);
    const area = first(variants, ["area", "size", "areaSize"]);
    const rateUnit = first(variants, ["rateUnit"]) || first(slots, ["rateUnit"]) || (/room|suite/i.test(item.category) ? "per night" : /dining|lounge/i.test(item.category) ? "per item" : /spa|amenit|session/i.test(item.category) ? "per session" : /meeting|event/i.test(item.category) ? "per event" : "");
    const amenityValues = [...(slots.amenities ?? []), ...(item.dynamicAttributes?.filters ?? []), ...(item.originTags ?? [])].flatMap((entry) => entry.split(",").map((value) => value.trim()).filter(Boolean));
    return { unitType, capacity, area, rateUnit, amenities: unique(amenityValues).slice(0, 5), bookingNote: first(slots, ["bookingNote", "availabilityNote", "booking"]) };
  };
  const openDetails = (item: CafeItem) => { setSelected(item); setSelectedPhotoIndex(0); setLightboxOpen(false); setRequestSent(false); };
  const closeDetails = () => {
    setSelected(null);
    setLightboxOpen(false);
    if (!preview && typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.has("item")) {
        ["item", "hospitalityImage", "hospitalityImages"].forEach((key) => url.searchParams.delete(key));
        window.history.replaceState(window.history.state, "", url.toString());
      }
    }
    handledDeepLink.current = "";
  };
  useEffect(() => {
    const linkedKey = linkedItemQuery || new URLSearchParams(window.location.search).get("item") || "";
    if (!linkedKey) { if (handledDeepLink.current) closeDetails(); return; }
    if (linkedKey === handledDeepLink.current) return;
    const linkedItem = findDeepLinkedItem(linkedKey);
    if (linkedItem) { handledDeepLink.current = linkedKey; openDetails(linkedItem); }
    else if (handledDeepLink.current) closeDetails();
  }, [preview, rawItems, linkedItemQuery]);
  useEffect(() => {
    if (preview) return;
    const onPopState = () => {
      const linkedKey = new URLSearchParams(window.location.search).get("item") ?? "";
      if (!linkedKey) { handledDeepLink.current = ""; closeDetails(); return; }
      const linkedItem = findDeepLinkedItem(linkedKey);
      if (linkedItem) { handledDeepLink.current = linkedKey; openDetails(linkedItem); }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [preview, rawItems]);
  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { if (lightboxOpen) setLightboxOpen(false); else closeDetails(); }
      else if (event.key === "ArrowLeft") movePhoto(-1);
      else if (event.key === "ArrowRight") movePhoto(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected, lightboxOpen]);
  const toggleSaved = (item: CafeItem) => setSavedKeys((current) => current.includes(keyOf(item)) ? current.filter((key) => key !== keyOf(item)) : [...current, keyOf(item)]);
  const toggleRequest = (item: CafeItem) => setRequestKeys((current) => current.includes(keyOf(item)) ? current.filter((key) => key !== keyOf(item)) : [...current, keyOf(item)]);
  const shareItem = async (item: CafeItem) => {
    const url = new URL(shareUrl || window.location.href, window.location.origin);
    url.search = "";
    url.hash = "";
    url.searchParams.set("item", deepLinkId(item));
    const itemUrl = url.toString();
    const details = itemDetails(item);
    const detailSummary = [item.description?.trim(), details.unitType, details.capacity ? `Capacity ${details.capacity}` : "", details.area, details.amenities.length ? `Amenities: ${details.amenities.join(", ")}` : "", details.bookingNote]
      .filter(Boolean).join(" · ").replace(/\s+/g, " ").trim();
    const shortSummary = detailSummary.length > 180 ? `${detailSummary.slice(0, 177).trimEnd()}…` : detailSummary;
    const title = item.name || "Hospitality offering";
    const text = [title, `Price: ${currencyPrice(item)}${details.rateUnit ? ` / ${details.rateUnit}` : ""}`, shortSummary].filter(Boolean).join("\n");
    const clipboardText = `${text}\n${itemUrl}`;
    const copyFallback = async (reason: string) => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(clipboardText);
        showShareToast(`${reason} Caption and item link copied.`);
      } catch {
        showShareToast(`${reason} Clipboard unavailable. Copy this link: ${itemUrl}`);
      }
    };
    if (typeof navigator.share !== "function") { await copyFallback("Native sharing is unavailable."); return; }
    try {
      await navigator.share({ title, text, url: itemUrl });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      await copyFallback("Share could not be completed.");
    }
  };
  const movePhoto = (direction: number) => {
    const photoCount = selected ? dishPhotos(selected).length : 0;
    if (photoCount) setSelectedPhotoIndex((current) => (current + direction + photoCount) % photoCount);
  };
  const startCategorySwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (slideCategories.length < 2 || (event.pointerType !== "touch" && event.pointerType !== "pen")) return;
    categorySwipeStart.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
    setCategoryDragOffset(0);
    setCategoryDragging(false);
  };
  const moveCategorySwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = categorySwipeStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { categorySwipeStart.current = null; setCategoryDragOffset(0); setCategoryDragging(false); return; }
    if (Math.abs(dx) > 4) { setCategoryDragging(true); setCategoryDragOffset(dx); }
  };
  const finishCategorySwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = categorySwipeStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 55) {
      const nextIndex = Math.min(slideCategories.length - 1, Math.max(0, activeSlideIndex + (dx < 0 ? 1 : -1)));
      suppressSlideClick.current = true;
      if (nextIndex !== activeSlideIndex) onSelectCategory(slideCategories[nextIndex]);
      window.setTimeout(() => { suppressSlideClick.current = false; }, 0);
    }
    categorySwipeStart.current = null;
    setCategoryDragOffset(0);
    setCategoryDragging(false);
  };
  const cancelCategorySwipe = () => {
    categorySwipeStart.current = null;
    setCategoryDragOffset(0);
    setCategoryDragging(false);
  };
  const selectedPhotos = selected ? dishPhotos(selected) : [];
  const selectedDetails = selected ? itemDetails(selected) : null;
  const requestEmail = emailHref ? `${emailHref}?subject=${encodeURIComponent("Hospitality reservation inquiry")}&body=${encodeURIComponent(`Offering(s): ${requestedItems.map((item) => item.name).join(", ")}\nCheck-in / date: ${checkIn}\nCheck-out / end date: ${checkOut}\nGuests / capacity: ${guestCount}`)}` : contactHref;

  return <>
    <section aria-label="Hospitality collection" className="space-y-3">
      <div className="rounded-2xl border p-3 shadow-sm" style={{ backgroundColor: cardSurface, borderColor: `${effectiveAccent}66`, color: cardInk }}>
        <div className="flex items-center justify-between gap-2"><div><p className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: effectivePrimary }}>Explore the collection</p><p className="mt-1 text-[11px] opacity-75">Choose a category, then save or request the offerings that suit your stay.</p></div><span className="shrink-0 rounded-full px-2.5 py-1 text-[9px] font-bold" style={{ backgroundColor: cafe.isOpen ? `${effectiveAccent}22` : surface, color: effectivePrimary }}>{cafe.isOpen ? "Available" : "Enquire"}</span></div>
        {categories.length ? <div className="mt-3 flex touch-pan-x gap-2 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Hospitality categories">{categories.map((category) => <button key={category} type="button" role="tab" aria-selected={activeCategory === category} onClick={() => onSelectCategory(category)} className="shrink-0 whitespace-nowrap rounded-full border px-3 py-2 text-[10px] font-semibold transition" style={activeCategory === category ? { backgroundColor: effectivePrimary, borderColor: effectivePrimary, color: primaryInk } : { backgroundColor: cardSurface, borderColor: `${effectiveAccent}88`, color: cardInk }}>{category}</button>)}</div> : null}
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Filter hospitality offerings">{([ ["all", "All"], ["available", "Available"], ["saved", `Saved · ${savedKeys.length}`] ] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={activeFilter === value} onClick={() => setActiveFilter(value)} className="rounded-full border px-2.5 py-1.5 text-[9px] font-bold" style={activeFilter === value ? { backgroundColor: effectiveAccent, borderColor: effectiveAccent, color: getReadableTextColor(effectiveAccent) } : { backgroundColor: surface, borderColor: `${effectiveAccent}66`, color: cardInk }}>{label}</button>)}</div>
      </div>
      {shareStatus ? <p role="status" aria-live="polite" className="pointer-events-none fixed bottom-20 left-1/2 z-[90] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 break-words rounded-xl border px-4 py-3 text-center text-[10px] leading-4 shadow-lg" style={{ backgroundColor: cardSurface, borderColor: `${effectiveAccent}66`, color: cardInk }}>{shareStatus}</p> : null}
        <div className="mt-2 min-w-0 overflow-hidden [touch-action:pan-y]" role="tabpanel" aria-label={`${activeCategory || "Hospitality collection"} offerings`} onPointerDown={startCategorySwipe} onPointerMove={moveCategorySwipe} onPointerUp={finishCategorySwipe} onPointerCancel={cancelCategorySwipe} onClickCapture={(event) => { if (suppressSlideClick.current) { event.preventDefault(); event.stopPropagation(); suppressSlideClick.current = false; } }}>
        <div className="flex" style={{ width: `${slideCategories.length * 100}%`, transform: `translate3d(calc(-${activeSlideIndex * categorySlideWidth}% + ${categoryDragOffset}px), 0, 0)`, transition: categoryDragging ? "none" : "transform 380ms cubic-bezier(0.22, 0.61, 0.36, 1)" }}>
          {slideCategories.map((category, categoryIndex) => {
            const categoryItems = filteredForCategory(category);
            const isActiveSlide = categoryIndex === activeSlideIndex;
            return <div key={category || "uncategorized-hospitality"} aria-hidden={!isActiveSlide} inert={!isActiveSlide} className="min-w-0 shrink-0" style={{ width: `${categorySlideWidth}%` }}>
              {categoryItems.length ? <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2.5 sm:gap-3">{categoryItems.map((item) => {
                const itemKey = keyOf(item);
                const detail = itemDetails(item);
                const saved = savedKeys.includes(itemKey);
                return <article key={itemKey} className="min-w-0 overflow-hidden rounded-2xl border shadow-sm" style={{ backgroundColor: cardSurface, borderColor: `${effectiveAccent}44`, color: cardInk }}>
                  <button type="button" onClick={() => openDetails(item)} aria-haspopup="dialog" aria-label={`View ${item.name || "offering"} details`} className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px]" style={{ outlineColor: effectiveAccent }}>
                    <HospitalityPhotoFrame item={item} cardInk={cardInk} surface={surface} />
                    <div className="p-2.5 sm:p-3"><h3 className="min-w-0 break-words text-xs font-bold sm:text-sm">{item.name || item.category || "Offering"}</h3>
                      {detail.unitType || detail.capacity ? <p className="mt-1 text-[9px] font-medium opacity-75">{[detail.unitType, detail.capacity].filter(Boolean).join(" · ")}</p> : null}
                      {detail.area ? <p className="mt-1 text-[9px] opacity-75">{detail.area}</p> : null}
                      {detail.amenities.length ? <div className="mt-2 flex max-h-12 flex-wrap gap-1 overflow-hidden">{detail.amenities.map((amenity) => <span key={amenity} className="rounded-full px-2 py-1 text-[8px] font-semibold" style={{ backgroundColor: `${effectiveAccent}18`, color: effectivePrimary }}>{amenity}</span>)}</div> : null}
                      <p className="mt-2 break-words text-[11px] font-bold sm:text-xs" style={{ color: effectivePrimary }}>{currencyPrice(item)}{detail.rateUnit ? <span className="ms-1 text-[8px] font-medium opacity-75">/ {detail.rateUnit.replace(/^per\s+/i, "")}</span> : null}</p>
                      {detail.bookingNote ? <p className="mt-1 line-clamp-2 text-[8px] leading-3 opacity-75">{detail.bookingNote}</p> : null}
                      {item.isAvailable === false ? <p className="mt-1 text-[9px] font-semibold opacity-70">Currently unavailable · enquire for details</p> : null}
                    </div>
                  </button>
                  <div className="flex gap-2 border-t px-2.5 py-2" style={{ borderColor: `${effectiveAccent}33` }}><button type="button" aria-pressed={saved} aria-label={saved ? `Remove ${item.name} from saved` : `Save ${item.name}`} onClick={(event) => { event.stopPropagation(); toggleSaved(item); }} className="grid min-h-9 min-w-10 place-items-center rounded-lg border px-2 text-sm" style={{ borderColor: `${effectiveAccent}77`, color: effectivePrimary }}>{saved ? "♥" : "♡"}</button><button type="button" onClick={(event) => { event.stopPropagation(); void shareItem(item); }} aria-label={`Share ${item.name}`} className="min-h-9 flex-1 rounded-lg border px-2 text-[9px] font-bold" style={{ borderColor: `${effectiveAccent}77`, color: effectivePrimary }}>Share</button></div>
                </article>;
              })}</div> : <div className="rounded-2xl border border-dashed p-5 text-center text-xs" style={{ borderColor: `${effectiveAccent}77`, color: surfaceInk }}>{activeFilter === "saved" ? "No saved offerings yet." : "No offerings in this category yet."}</div>}
            </div>;
          })}
        </div>
      </div>
    </section>

    <div className="sticky bottom-0 z-30 -mx-4 mt-3 border-t px-3 py-2.5 shadow-[0_-8px_24px_rgba(28,25,23,0.12)] backdrop-blur sm:-mx-6 sm:px-4" style={{ backgroundColor: `${cardSurface}F2`, borderColor: `${effectiveAccent}66` }}>
      <div className="mx-auto flex max-w-3xl items-center gap-2"><div className="min-w-0 flex-1"><p className="text-[10px] font-bold" style={{ color: effectivePrimary }}>{requestKeys.length ? `${requestKeys.length} selected for a request` : "Your stay plan"}</p><p className="truncate text-[9px] opacity-70" style={{ color: cardInk }}>{requestedItems.length ? requestedItems.map((item) => item.name).join(" · ") : `${savedKeys.length} saved offering${savedKeys.length === 1 ? "" : "s"}`}</p></div>{requestKeys.length ? <button type="button" onClick={() => requestedItems[0] && openDetails(requestedItems[0])} className="shrink-0 rounded-lg border px-2.5 py-2 text-[9px] font-bold" style={{ borderColor: `${effectiveAccent}77`, color: effectivePrimary }}>Review</button> : null}{requestEmail ? <a href={requestEmail} className="grid min-h-10 shrink-0 place-items-center rounded-xl px-3 text-[9px] font-bold" style={{ backgroundColor: effectiveAccent, color: getReadableTextColor(effectiveAccent) }}>{emailHref ? "Send inquiry" : "Contact"}</a> : <button type="button" onClick={() => requestedItems[0] && openDetails(requestedItems[0])} className="min-h-10 shrink-0 rounded-xl px-3 text-[9px] font-bold" style={{ backgroundColor: effectiveAccent, color: getReadableTextColor(effectiveAccent) }}>Select offering</button>}</div>
    </div>

    {selected && selectedDetails && typeof document !== "undefined" ? createPortal(<div className="fixed inset-0 z-[250] flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4" role="presentation" onClick={closeDetails}>
      <section role="dialog" aria-modal="true" aria-label={`${selected.name} details`} onClick={(event) => event.stopPropagation()} className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[28px] border p-4 shadow-2xl sm:rounded-[28px] sm:p-5" style={{ backgroundColor: cardSurface, borderColor: `${effectiveAccent}66`, color: cardInk }}>
        <div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: effectivePrimary }}>Offering details</p><h2 className="mt-1 text-xl font-semibold">{selected.name}</h2><p className="mt-1 text-sm font-bold" style={{ color: effectivePrimary }}>{currencyPrice(selected)}{selectedDetails.rateUnit ? ` / ${selectedDetails.rateUnit}` : ""}</p></div><button type="button" onClick={closeDetails} aria-label="Close offering details" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border text-xl" style={{ borderColor: `${effectiveAccent}77`, color: cardInk }}>×</button></div>
        {selectedPhotos.length ? <div className="relative mt-4 h-56 overflow-hidden rounded-2xl border bg-black/5 sm:h-72" style={{ borderColor: `${effectiveAccent}55` }}><button type="button" onClick={() => setLightboxOpen(true)} aria-label="Open offering photo full screen" className="absolute inset-0 flex h-full w-full cursor-zoom-in items-center justify-center"><img src={selectedPhotos[selectedPhotoIndex % selectedPhotos.length]} alt={`${selected.name} photo ${selectedPhotoIndex + 1} of ${selectedPhotos.length}`} className="h-full w-full object-contain object-center" /></button>{selectedPhotos.length > 1 ? <><button type="button" aria-label="Previous offering photo" onClick={() => movePhoto(-1)} className="absolute left-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-2xl text-white">‹</button><button type="button" aria-label="Next offering photo" onClick={() => movePhoto(1)} className="absolute right-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-2xl text-white">›</button><span className="absolute bottom-2 right-2 z-10 rounded-full bg-black/65 px-2.5 py-1 text-[9px] font-bold text-white">{selectedPhotoIndex + 1} / {selectedPhotos.length}</span></> : null}</div> : null}
        {selected.description ? <p className="mt-3 whitespace-pre-wrap text-sm leading-6 opacity-85">{selected.description}</p> : null}
        <div className="mt-4 grid grid-cols-2 gap-2">{[["Capacity", selectedDetails.capacity], ["Bed / unit", selectedDetails.unitType], ["Area", selectedDetails.area], ["Availability", selected.isAvailable === false ? "Currently unavailable" : "Contact to confirm"]].filter(([, value]) => Boolean(value)).map(([label, value]) => <div key={label} className="rounded-xl border p-3" style={{ backgroundColor: surface, borderColor: `${effectiveAccent}44` }}><p className="text-[9px] font-bold uppercase tracking-wide opacity-65">{label}</p><p className="mt-1 break-words text-xs font-semibold">{value}</p></div>)}</div>
        {selectedDetails.amenities.length ? <section className="mt-4"><h3 className="text-[10px] font-bold uppercase tracking-wide opacity-70">Amenities & highlights</h3><div className="mt-2 flex flex-wrap gap-1.5">{selectedDetails.amenities.map((amenity) => <span key={amenity} className="rounded-full px-2.5 py-1.5 text-[9px] font-semibold" style={{ backgroundColor: `${effectiveAccent}1A`, color: effectivePrimary }}>{amenity}</span>)}</div></section> : null}
        {selectedDetails.bookingNote ? <p className="mt-3 rounded-xl border p-3 text-[11px] leading-5" style={{ borderColor: `${effectiveAccent}44`, backgroundColor: surface }}>{selectedDetails.bookingNote}</p> : null}
        <div className="mt-4 grid grid-cols-2 gap-2"><label className="text-[9px] font-bold uppercase tracking-wide opacity-70">Check-in / date<input type="date" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} className="mt-1 w-full rounded-lg border bg-transparent px-2 py-2 text-xs font-normal" style={{ borderColor: `${effectiveAccent}66`, color: cardInk }} /></label><label className="text-[9px] font-bold uppercase tracking-wide opacity-70">Check-out / end date<input type="date" value={checkOut} onChange={(event) => setCheckOut(event.target.value)} className="mt-1 w-full rounded-lg border bg-transparent px-2 py-2 text-xs font-normal" style={{ borderColor: `${effectiveAccent}66`, color: cardInk }} /></label><label className="col-span-2 text-[9px] font-bold uppercase tracking-wide opacity-70">Guests / capacity<input inputMode="numeric" value={guestCount} onChange={(event) => setGuestCount(event.target.value)} placeholder={selectedDetails.capacity || "Enter guest or attendee count"} className="mt-1 w-full rounded-lg border bg-transparent px-2 py-2 text-xs font-normal" style={{ borderColor: `${effectiveAccent}66`, color: cardInk }} /></label></div>
        <div className="mt-4 flex gap-2"><button type="button" disabled={selected.isAvailable === false} onClick={() => { if (!requestKeys.includes(keyOf(selected))) toggleRequest(selected); setRequestSent(true); }} className="min-h-11 flex-1 rounded-xl px-3 text-[10px] font-bold disabled:opacity-50" style={{ backgroundColor: effectiveAccent, color: getReadableTextColor(effectiveAccent) }}>{requestKeys.includes(keyOf(selected)) ? "Selected for request" : "Add to stay request"}</button><button type="button" onClick={() => toggleSaved(selected)} className="min-h-11 rounded-xl border px-3 text-[10px] font-bold" style={{ borderColor: `${effectiveAccent}77`, color: effectivePrimary }}>{savedKeys.includes(keyOf(selected)) ? "♥ Saved" : "♡ Save"}</button></div>
        {requestSent ? <p role="status" className="mt-2 rounded-lg p-2 text-center text-[10px] font-semibold" style={{ backgroundColor: `${effectiveAccent}18`, color: effectivePrimary }}>Added to your saved stay request. Use the bar below to review or contact the property.</p> : null}
      </section>
    </div>, document.body) : null}
    {selected && lightboxOpen && selectedPhotos.length && typeof document !== "undefined" ? createPortal(<div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/95 p-3 sm:p-6" role="presentation" onClick={() => setLightboxOpen(false)}><section role="dialog" aria-modal="true" aria-label={`${selected.name} full-screen photo`} onClick={(event) => event.stopPropagation()} className="relative flex h-full w-full items-center justify-center"><img src={selectedPhotos[selectedPhotoIndex % selectedPhotos.length]} alt={`${selected.name} photo ${selectedPhotoIndex + 1} of ${selectedPhotos.length}`} className="max-h-full max-w-full object-contain object-center" /><button type="button" onClick={() => setLightboxOpen(false)} aria-label="Close full-screen photo" className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-3xl text-white">×</button>{selectedPhotos.length > 1 ? <><button type="button" onClick={() => movePhoto(-1)} aria-label="Previous photo" className="absolute left-1 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-4xl text-white sm:left-4">‹</button><button type="button" onClick={() => movePhoto(1)} aria-label="Next photo" className="absolute right-1 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-4xl text-white sm:right-4">›</button></> : null}</section></div>, document.body) : null}
  </>;
}

type ServiceFilterPreset = { label: string; terms: string[]; priceOnly?: boolean };
type ServiceBadgeRule = { pattern: string; label: string; icon: string };
type ServiceUiPreset = {
  categories: string[];
  filters: ServiceFilterPreset[];
  action: string;
  selectionTitle: string;
  metadataLabels?: { duration: string; vehicle: string; warranty: string };
  dateLabel?: string;
  timeLabel?: string;
  badgeRules?: ServiceBadgeRule[];
};

const serviceUiPresets: Record<string, ServiceUiPreset> = {
  "auto-service-garage": { categories: ["Engine & Diagnostics", "Brakes & Suspension", "Oil & Maintenance", "Spare Parts", "Body & Paint"], filters: [{ label: "Same-Day", terms: ["same-day", "same day", "express", "today"] }, { label: "Diagnostics", terms: ["diagnostic", "inspection", "checkup"] }, { label: "Spare Parts", terms: ["parts", "spare", "replacement"] }, { label: "Warranty", terms: ["warranty", "guarantee"] }], action: "+ Book Service", selectionTitle: "Workshop Request", metadataLabels: { duration: "Estimated time", vehicle: "Vehicle", warranty: "Warranty" }, dateLabel: "Workshop date", timeLabel: "Preferred time", badgeRules: [{ pattern: "warranty|guarantee", label: "Warranty", icon: "✓" }, { pattern: "diagnostic|inspection", label: "Diagnostics", icon: "⌕" }, { pattern: "same.day|express", label: "Fast service", icon: "⚡" }, { pattern: "part|genuine", label: "Parts", icon: "◆" }] },
  "car-wash-detailing": { categories: ["Exterior Wash", "Full Detailing", "Interior Care", "Polish & Protection", "Packages"], filters: [{ label: "Express Wash", terms: ["same-day", "same day", "express", "quick"] }, { label: "Detailing", terms: ["detail", "polish", "wax"] }, { label: "Interior Care", terms: ["interior", "seat", "vacuum"] }, { label: "Packages", terms: ["package", "bundle", "monthly"] }], action: "+ Book Wash", selectionTitle: "Wash Booking", metadataLabels: { duration: "Service time", vehicle: "Vehicle size", warranty: "Protection" }, dateLabel: "Wash date", timeLabel: "Arrival time", badgeRules: [{ pattern: "detail|polish|wax|ceramic", label: "Detailing", icon: "✦" }, { pattern: "interior|seat|vacuum", label: "Interior care", icon: "✓" }, { pattern: "express|same.day", label: "Express bay", icon: "⚡" }, { pattern: "package|bundle|member", label: "Package", icon: "◆" }] },
  "phone-laptop-repair": { categories: ["Phone Repairs", "Laptop & MacBook", "Screen & Glass", "Battery & Power", "Diagnostics"], filters: [{ label: "Same-Day", terms: ["same-day", "same day", "express", "today"] }, { label: "Screen / Glass", terms: ["screen", "glass", "display"] }, { label: "Battery Replacement", terms: ["battery", "power", "charging"] }, { label: "Free Diagnostics", terms: ["free diagnostic", "no-cost diagnostic"] }], action: "+ Book Repair", selectionTitle: "Repair Request", metadataLabels: { duration: "Repair time", vehicle: "Device", warranty: "Repair warranty" }, dateLabel: "Drop-off date", timeLabel: "Preferred time", badgeRules: [{ pattern: "warranty|guarantee", label: "Repair warranty", icon: "✓" }, { pattern: "diagnostic|inspection", label: "Diagnostics", icon: "⌕" }, { pattern: "screen|glass|display", label: "Screen repair", icon: "▣" }, { pattern: "same.day|express", label: "Fast repair", icon: "⚡" }] },
  "home-maintenance": { categories: ["Plumbing", "Electrical", "Appliance Repair", "Air Conditioning", "Home Improvements"], filters: [{ label: "Same-Day Visit", terms: ["same-day", "same day", "urgent", "today"] }, { label: "Emergency", terms: ["emergency", "urgent", "callout"] }, { label: "Plumbing", terms: ["plumbing", "pipe", "tap", "leak"] }, { label: "Electrical & AC", terms: ["electrical", "wiring", "power", "air conditioning", "hvac"] }], action: "+ Request a Visit", selectionTitle: "Home Service Request", metadataLabels: { duration: "Visit duration", vehicle: "Service area", warranty: "Work guarantee" }, dateLabel: "Visit date", timeLabel: "Preferred arrival", badgeRules: [{ pattern: "warranty|guarantee|licensed", label: "Work guarantee", icon: "✓" }, { pattern: "emergency|urgent|callout", label: "Emergency callout", icon: "⚡" }, { pattern: "plumb|pipe|tap|leak", label: "Plumbing", icon: "⌁" }, { pattern: "electrical|wiring|power|hvac|air conditioning", label: "Home systems", icon: "⌂" }] },
  "cleaning-housekeeping": { categories: ["Home Cleaning", "Office Cleaning", "Deep Cleaning", "Move-in / Move-out", "Regular Housekeeping"], filters: [{ label: "Same-Day", terms: ["same-day", "same day", "today", "express"] }, { label: "Deep Clean", terms: ["deep clean", "deep cleaning"] }, { label: "Move-in / Move-out", terms: ["move-in", "move in", "move-out", "move out"] }, { label: "Eco Products", terms: ["eco", "green", "natural"] }], action: "+ Book Cleaning", selectionTitle: "Cleaning Request", metadataLabels: { duration: "Cleaning time", vehicle: "Space / area", warranty: "Plan" }, dateLabel: "Cleaning date", timeLabel: "Preferred arrival", badgeRules: [{ pattern: "eco|green|natural", label: "Eco products", icon: "✿" }, { pattern: "deep.clean", label: "Deep clean", icon: "✓" }, { pattern: "regular|weekly|monthly", label: "Regular plan", icon: "↻" }, { pattern: "same.day|express", label: "Express slot", icon: "⚡" }] },
  "printing-design-copy": { categories: ["Printing & Copy", "Graphic Design", "Branding & Logos", "Business Materials", "Finishing"], filters: [{ label: "Same-Day Turnaround", terms: ["same-day", "same day", "express", "today"] }, { label: "Business Cards", terms: ["business card", "cards"] }, { label: "Design", terms: ["design", "logo", "branding"] }, { label: "Bulk Orders", terms: ["bulk", "volume", "wholesale"] }], action: "+ Request a Print Quote", selectionTitle: "Print Order Request", metadataLabels: { duration: "Turnaround", vehicle: "Format / quantity", warranty: "Finishing" }, dateLabel: "Needed by", timeLabel: "Pickup time", badgeRules: [{ pattern: "same.day|express|turnaround", label: "Fast turnaround", icon: "⚡" }, { pattern: "design|logo|brand", label: "Design", icon: "✎" }, { pattern: "bulk|volume|wholesale", label: "Bulk order", icon: "▤" }, { pattern: "finish|bind|laminat|foil", label: "Finishing", icon: "✦" }] },
  "event-planner-decoration": { categories: ["All", "Weddings", "Birthdays", "Corporate", "Rentals"], filters: [{ label: "Packages", terms: ["package", "bundle", "tier"] }, { label: "Venue Size", terms: ["venue", "guest", "capacity", "attendee"] }, { label: "Price", terms: [], priceOnly: true }, { label: "Custom Themes", terms: ["custom", "theme", "style", "decor"] }], action: "+ Book Package", selectionTitle: "Event Request" },
  "photography-videography": { categories: ["All", "Weddings", "Portraits", "Corporate", "Video Production"], filters: [{ label: "Packages", terms: ["package", "bundle"] }, { label: "Studio Sessions", terms: ["studio", "portrait", "headshot"] }, { label: "Events", terms: ["wedding", "event", "corporate"] }, { label: "Video", terms: ["video", "film", "cinematic"] }], action: "+ Book Session", selectionTitle: "Booking Request" },
  "training-academy-tutoring": { categories: ["All", "Courses", "Tutoring", "Languages", "Exam Preparation"], filters: [{ label: "Online", terms: ["online", "remote", "virtual"] }, { label: "Beginner", terms: ["beginner", "starter", "introductory"] }, { label: "Certificate", terms: ["certificate", "certified", "qualification"] }, { label: "Private Tutoring", terms: ["private", "one-to-one", "tutoring"] }], action: "+ Enroll / Book", selectionTitle: "Enrollment Request" },
  "laundry-dry-cleaning": { categories: ["All", "Wash & Fold", "Dry Cleaning", "Pressing", "Pickup & Delivery"], filters: [{ label: "Same-Day", terms: ["same-day", "same day", "express", "today"] }, { label: "Pickup & Delivery", terms: ["pickup", "delivery", "collect"] }, { label: "Dry Cleaning", terms: ["dry clean", "delicate", "suit"] }, { label: "Express", terms: ["express", "rush", "24 hour"] }], action: "+ Book Pickup", selectionTitle: "Pickup Request" },
  "pet-care-veterinary": { categories: ["All", "Veterinary Care", "Grooming", "Vaccinations", "Pet Supplies"], filters: [{ label: "Appointments", terms: ["appointment", "consultation", "checkup"] }, { label: "Vaccinations", terms: ["vaccination", "vaccine", "immunization"] }, { label: "Grooming", terms: ["grooming", "bath", "nail"] }, { label: "Supplies", terms: ["food", "supplies", "accessory"] }], action: "+ Book Appointment", selectionTitle: "Care Request" },
  "custom-business-other": { categories: ["All", "Offerings", "Services", "Packages", "Specials"], filters: [{ label: "Packages", terms: ["package", "bundle", "tier"] }, { label: "Custom", terms: ["custom", "made-to-order", "bespoke"] }, { label: "Pickup", terms: ["pickup", "collect", "delivery"] }, { label: "Consultation", terms: ["consultation", "discuss", "quote"] }], action: "+ Select / Inquire", selectionTitle: "Inquiry" },
};

const serviceCategoryAliases: Record<string, string[]> = {
  "Engine & Diagnostics": ["engine", "diagnostic", "inspection", "checkup"], "Brakes & Suspension": ["brake", "suspension", "shock"], "Oil & Maintenance": ["oil", "maintenance", "tune-up"], "Spare Parts": ["parts", "spare", "replacement"], "Body & Paint": ["body", "paint", "collision"],
  "Exterior Wash": ["exterior", "wash", "outside"], "Full Detailing": ["detail", "polish", "wax", "ceramic"], "Interior Care": ["interior", "seat", "vacuum"], "Polish & Protection": ["polish", "wax", "protection", "ceramic"], "Packages": ["package", "bundle", "monthly"],
  "Phone Repairs": ["phone", "mobile", "cell"], "Laptop & MacBook": ["laptop", "macbook", "computer"], "Battery & Power": ["battery", "charging", "power"], "Free Diagnostics": ["diagnostic", "inspection", "free"],
  "Screen & Glass": ["screen", "glass", "display"], "Diagnostics": ["diagnostic", "inspection", "checkup"],
  "Appliance Repair": ["appliance", "fridge", "washer", "oven"], "Air Conditioning": ["air conditioning", "hvac", "cooling", "ac"], "Home Improvements": ["renovation", "improvement", "installation"],
  "Home Cleaning": ["home", "house", "residential"], "Office Cleaning": ["office", "commercial", "workplace"], "Deep Cleaning": ["deep", "detail clean"], "Move-in / Move-out": ["move-in", "move in", "move-out", "move out"], "Regular Housekeeping": ["regular", "weekly", "monthly", "housekeeping"],
  "Printing & Copy": ["print", "copy", "photocopy"], "Graphic Design": ["design", "graphic", "layout"], "Branding & Logos": ["branding", "logo", "identity"], "Business Materials": ["business card", "brochure", "flyer", "stationery"], "Finishing": ["finish", "binding", "lamination", "foil"],
  "Weddings": ["wedding", "bridal"], "Birthdays": ["birthday", "party"], "Corporate": ["corporate", "business", "conference"], "Rentals": ["rental", "hire"],
};

const serviceSmokeTestSectorIds = new Set(["auto-service-garage", "car-wash-detailing", "phone-laptop-repair", "home-maintenance", "cleaning-housekeeping", "printing-design-copy"]);

function ServicesCustomGrid({ items: rawItems, currencyPrice, effectiveAccent, effectivePrimary, cardSurface, cardInk, group, sectorId, layout }: { items: CafeItem[]; currencyPrice: (item: CafeItem) => string; effectiveAccent: string; effectivePrimary: string; cardSurface: string; cardInk: string; group: "services" | "custom"; sectorId: string; layout: "grid" | "list" }) {
  const items = normalizePreviewItems(rawItems);
  const searchParams = useSearchParams();
  const requestedSector = searchParams?.get("serviceSector") ?? "";
  const activeSectorId = group === "services" && serviceSmokeTestSectorIds.has(requestedSector) ? requestedSector : sectorId;
  const preset = serviceUiPresets[activeSectorId] ?? { categories: [...new Set(items.map((item) => item.category).filter(Boolean))], filters: [{ label: "Packages", terms: ["package", "bundle"] }, { label: "Same-Day", terms: ["same-day", "same day", "express"] }], action: "+ Book / Select", selectionTitle: "Service Request" };
  const categories = [...new Set([...preset.categories, ...items.map((item) => item.category.trim()).filter(Boolean)])].slice(0, 12);
  const [activeCategory, setActiveCategory] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [selected, setSelected] = useState<CafeItem | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [requestItems, setRequestItems] = useState<string[]>([]);
  const [requestSent, setRequestSent] = useState(false);
  const detailPhotoPauseUntil = useRef(0);
  const categorySwipeStart = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const suppressSwipeClick = useRef(false);
  const categoryStripRef = useRef<HTMLDivElement>(null);
  const [categoryDragOffset, setCategoryDragOffset] = useState(0);
  const [categoryDragging, setCategoryDragging] = useState(false);

  useEffect(() => { setActiveCategory(""); setActiveFilter(""); setSelected(null); setRequestItems([]); }, [activeSectorId]);

  const itemText = (item: CafeItem) => {
    const attributes = item.dynamicAttributes;
    return [item.name, item.category, item.type, item.serviceGroup, item.serviceType, item.serviceCategory, item.filterGroup, item.description, item.pricingMode, item.priceMode, item.priceType, item.priceLabel, item.priceNote, item.pricingNote, item.quoteNote, item.duration, item.durationMinutes, item.vehicle, item.vehicleType, item.vehicleTypes?.join(" "), item.warranty, item.warrantyNote, ...(item.filters ?? []), ...(item.serviceFilters ?? []), ...(item.dynamicAttributes?.filters ?? []), ...item.originTags ?? [], ...item.moodTags ?? [], ...item.dietaryTags ?? [], ...Object.entries(attributes?.variants ?? {}).flatMap(([key, values]) => [key, ...values]), ...Object.entries(attributes?.slots ?? {}).flatMap(([key, values]) => [key, ...values]), ...Object.keys(attributes?.checklists ?? {})].filter(Boolean).join(" ").toLowerCase();
  };
  const detailFor = (item: CafeItem) => {
    const variants = item.dynamicAttributes?.variants ?? {};
    const slots = item.dynamicAttributes?.slots ?? {};
    const firstValue = (pattern: RegExp) => Object.entries({ ...variants, ...slots }).find(([key, values]) => pattern.test(key) && values.length)?.[1]?.[0] ?? "";
    const durationValue = item.durationMinutes ?? item.dynamicAttributes?.durationMinutes;
    const duration = item.duration || item.dynamicAttributes?.duration || (durationValue !== undefined && durationValue !== null ? `${durationValue} min` : "") || firstValue(/duration|length|turnaround|schedule|program/i) || itemText(item).match(/\d+\s*(?:min(?:ute)?s?|hours?|weeks?|days?)/i)?.[0] || "";
    const vehicle = item.vehicleType || item.vehicle || item.dynamicAttributes?.vehicleType || item.dynamicAttributes?.vehicle || item.vehicleTypes?.join(", ") || firstValue(/vehicle|device|car size|vehicle size|service area|area|quantity|format/i);
    const warranty = item.warranty || item.warrantyNote || item.dynamicAttributes?.warranty || item.dynamicAttributes?.warrantyNote || firstValue(/warranty|guarantee|protection|plan|finishing/i);
    const numericPrice = Number(item.priceETB);
    const fromPrice = item.priceFrom ?? item.dynamicAttributes?.priceFrom;
    const toPrice = item.priceTo ?? item.dynamicAttributes?.priceTo;
    const isQuote = item.quoteOnly === true || item.quoteRequired === true || item.priceOnRequest === true || item.dynamicAttributes?.quoteOnly === true || item.dynamicAttributes?.quoteRequired === true || item.dynamicAttributes?.priceOnRequest === true || /quote|request|estimate|inquir/i.test([item.pricingMode, item.priceMode, item.priceType, item.dynamicAttributes?.pricingMode, item.dynamicAttributes?.priceMode].filter(Boolean).join(" "));
    const amount = (value: number) => currencyPrice({ ...item, priceETB: value });
    const price = isQuote ? item.priceLabel || item.dynamicAttributes?.priceLabel || "Price on request" : Number.isFinite(fromPrice) && Number(fromPrice) > 0 ? `${group === "custom" ? "Starts from" : "From"} ${amount(Number(fromPrice))}${Number.isFinite(toPrice) && Number(toPrice) > Number(fromPrice) ? ` – ${amount(Number(toPrice))}` : ""}` : Number.isFinite(numericPrice) && numericPrice > 0 ? `${group === "custom" ? "Starts from" : "From"} ${currencyPrice(item)}` : item.priceLabel || item.dynamicAttributes?.priceLabel || "Price on request";
    const tags = [...new Set([...(item.filters ?? []), ...(item.serviceFilters ?? []), ...(item.dynamicAttributes?.serviceFilters ?? []), ...(item.dynamicAttributes?.filters ?? []), ...(item.originTags ?? []), ...(item.moodTags ?? []), ...(item.dietaryTags ?? [])].map((tag) => tag.trim()).filter(Boolean))].slice(0, 8);
    const badges = tags.map((tag) => {
      const rule = preset.badgeRules?.find((candidate) => new RegExp(candidate.pattern, "i").test(tag));
      return { text: rule?.label ?? tag, icon: rule?.icon ?? "•" };
    }).filter((badge, index, list) => list.findIndex((candidate) => candidate.text.toLowerCase() === badge.text.toLowerCase()) === index).slice(0, 3);
    const overview = (item.description || item.quoteNote || item.pricingNote || item.dynamicAttributes?.quoteNote || "").split(/[\n•.!?]+/).map((part) => part.trim()).filter(Boolean).slice(0, 3);
    const labels = preset.metadataLabels ?? { duration: "Estimated time", vehicle: "Service details", warranty: "Included" };
    const metadata = [{ label: labels.duration, value: duration }, { label: labels.vehicle, value: vehicle }, { label: labels.warranty, value: warranty }].filter((entry) => Boolean(entry.value));
    return { duration, vehicle, warranty, price, tags, badges, metadata, overview: overview.length ? overview : ["Contact the business to confirm scope, pricing and availability."] };
  };
  const quickFilters = group === "services" ? [{ label: "All Services", terms: [] }, ...preset.filters.filter((filter) => filter.label !== "All Services")] : preset.filters;
  const matchesFilter = (item: CafeItem) => {
    const text = itemText(item);
    const filter = quickFilters.find((option) => option.label === activeFilter);
    return !activeFilter || !filter || (filter.label === "All Services" ? true : filter.priceOnly ? Number(String(item.priceETB).replace(/[^\d.]/g, "")) > 0 : filter.terms.some((term) => text.includes(term.toLowerCase())));
  };
  const matchesCategory = (item: CafeItem, category: string) => !category || category === "All" || category === "All Services" || (serviceCategoryAliases[category] ?? [category.toLowerCase()]).some((term) => itemText(item).includes(term.toLowerCase()));
  const filteredByBadge = items.filter(matchesFilter);
  const filtered = filteredByBadge.filter((item) => matchesCategory(item, activeCategory));
  const keyOf = (item: CafeItem) => dishLikeKey(item);
  const openDetails = (item: CafeItem) => { setSelected(item); setSelectedPhoto(0); setSelectedVariants({}); setRequestSent(false); detailPhotoPauseUntil.current = 0; };
  const selectedPhotos = selected ? dishPhotos(selected) : [];
  const selectedDetails = selected ? detailFor(selected) : null;
  const variantGroups = selected ? [
    ...Object.entries(selected.dynamicAttributes?.variants ?? {}).filter(([, values]) => values.length).map(([label, options]) => ({ label, options })),
    ...(selected.modifiers ?? []).map((modifier) => ({ label: modifier.group, options: modifier.options })),
  ] : [];
  const selectedCount = requestItems.length;
  const openSelectedOrFirst = () => { const next = items.find((item) => requestItems.includes(keyOf(item))) ?? items[0]; if (next) openDetails(next); };
  const movePhoto = (offset: number) => { detailPhotoPauseUntil.current = Date.now() + 5000; setSelectedPhoto((current) => selectedPhotos.length ? (current + offset + selectedPhotos.length) % selectedPhotos.length : 0); };
  const closeDetails = () => setSelected(null);
  const toggleRequestItem = (item: CafeItem) => setRequestItems((current) => current.includes(keyOf(item)) ? current.filter((key) => key !== keyOf(item)) : [...current, keyOf(item)]);
  useEffect(() => {
    if (!selected || selectedPhotos.length < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && Date.now() >= detailPhotoPauseUntil.current) setSelectedPhoto((current) => (current + 1) % selectedPhotos.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [selected, selectedPhotos.length]);

  const swipeCategories = categories.filter((category) => category !== "All" && category !== "All Services");
  const swipeSlides = ["", ...swipeCategories];
  const activeSwipeIndex = activeCategory ? Math.max(0, swipeSlides.indexOf(activeCategory)) : 0;
  const categorySlideWidth = 100 / Math.max(1, swipeSlides.length);
  useEffect(() => {
    if (group !== "services" || !activeCategory) return;
    categoryStripRef.current?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [activeCategory, group]);
  const startServiceCategorySwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (group !== "services" || swipeSlides.length < 2 || event.pointerType === "mouse" || (event.pointerType !== "touch" && event.pointerType !== "pen" && event.button !== 0)) return;
    categorySwipeStart.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
    setCategoryDragOffset(0);
    setCategoryDragging(false);
  };
  const moveServiceCategorySwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = categorySwipeStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaY) > 10 && Math.abs(deltaY) > Math.abs(deltaX) * 1.2) {
      categorySwipeStart.current = null;
      setCategoryDragOffset(0);
      setCategoryDragging(false);
      return;
    }
    if (Math.abs(deltaX) > 3) {
      setCategoryDragging(true);
      const atEdge = (activeSwipeIndex === 0 && deltaX > 0) || (activeSwipeIndex === swipeSlides.length - 1 && deltaX < 0);
      setCategoryDragOffset(atEdge ? deltaX * 0.28 : deltaX);
    }
  };
  const finishServiceCategorySwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = categorySwipeStart.current;
    categorySwipeStart.current = null;
    if (!start || start.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    const changedSlide = Math.abs(deltaX) >= 64 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25;
    if (Math.abs(deltaX) > 8) {
      suppressSwipeClick.current = true;
      window.setTimeout(() => { suppressSwipeClick.current = false; }, 0);
    }
    if (changedSlide) {
      const nextIndex = Math.max(0, Math.min(swipeSlides.length - 1, activeSwipeIndex + (deltaX < 0 ? 1 : -1)));
      if (nextIndex !== activeSwipeIndex) setActiveCategory(swipeSlides[nextIndex]);
    }
    setCategoryDragOffset(0);
    setCategoryDragging(false);
  };
  const cancelServiceCategorySwipe = () => {
    categorySwipeStart.current = null;
    setCategoryDragOffset(0);
    setCategoryDragging(false);
  };
  const renderServiceCard = (item: CafeItem) => {
    const detail = detailFor(item);
    return <article key={keyOf(item)} className={`min-w-0 overflow-hidden rounded-2xl border shadow-sm ${layout === "list" ? "flex items-stretch" : ""}`} style={{ borderColor: `${effectiveAccent}40`, backgroundColor: cardSurface, color: cardInk }}>
      <button type="button" onClick={() => openDetails(item)} aria-label={`View ${item.name} details`} className={`min-w-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${layout === "list" ? "flex flex-1 items-stretch" : "block w-full"}`} style={{ color: cardInk }}>
        <HospitalityPhotoFrame item={item} cardInk={cardInk} surface={cardSurface} showCategory={false} className={layout === "list" ? "w-24 shrink-0 self-stretch aspect-auto sm:w-32" : "aspect-[4/3] w-full"} />
        <div className="min-w-0 flex-1 p-2.5"><h3 className="min-h-8 whitespace-normal break-words text-xs font-bold leading-4">{item.name || (group === "custom" ? "Offering" : "Service")}</h3><p className="mt-1 break-words text-[10px] font-bold leading-3.5" style={{ color: effectivePrimary }}>{detail.price}</p>
          {detail.metadata.slice(0, 2).map((entry) => <p key={`${entry.label}-${entry.value}`} className="mt-1 min-w-0 break-words text-[8px] font-medium leading-3 opacity-75"><span className="font-bold">{entry.label}:</span> {entry.value}</p>)}
          {detail.badges.length ? <div className="mt-1.5 flex min-w-0 flex-wrap gap-1">{detail.badges.slice(0, 2).map((badge) => <span key={badge.text} className="max-w-full whitespace-normal break-words rounded-full px-1.5 py-1 text-[8px] font-semibold leading-3" style={{ backgroundColor: `${effectiveAccent}1D`, color: effectivePrimary }}>{badge.icon} {badge.text}</span>)}</div> : null}
        </div>
      </button>
      <button type="button" disabled={item.isAvailable === false} onClick={() => openDetails(item)} className={`whitespace-normal break-words px-2 py-2 text-[9px] font-bold leading-tight disabled:cursor-not-allowed disabled:opacity-50 ${layout === "list" ? "w-24 shrink-0" : "min-h-10 w-full"}`} style={{ backgroundColor: effectiveAccent, color: getReadableTextColor(effectiveAccent) }}>{item.isAvailable === false ? "Unavailable" : preset.action}</button>
    </article>;
  };

  return <>
    <div ref={categoryStripRef} className="mb-2 flex min-w-0 max-w-full flex-nowrap touch-pan-x overflow-x-auto overscroll-x-contain whitespace-nowrap pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Service categories">{categories.map((category) => { const active = activeCategory === category || (!activeCategory && (category === "All" || category === "All Services")); return <button key={category} type="button" role="tab" aria-selected={active} onClick={() => setActiveCategory(category === "All" || category === "All Services" ? "" : activeCategory === category ? "" : category)} className="min-h-9 shrink-0 whitespace-nowrap rounded-full border px-3 py-2 text-[10px] font-bold transition" style={{ borderColor: active ? effectivePrimary : `${effectiveAccent}55`, backgroundColor: active ? effectivePrimary : cardSurface, color: active ? getReadableTextColor(effectivePrimary) : cardInk }}>{category}</button>; })}</div>
    <div className="mb-3 flex min-w-0 max-w-full flex-nowrap touch-pan-x overflow-x-auto overscroll-x-contain whitespace-nowrap pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label="Service filters">{quickFilters.map((filter) => { const active = activeFilter === filter.label || (!activeFilter && filter.label === "All Services"); return <button key={filter.label} type="button" aria-pressed={active} onClick={() => { if (filter.label === "All Services") { setActiveCategory(""); setActiveFilter(""); } else setActiveFilter((current) => current === filter.label ? "" : filter.label); }} className="min-h-8 shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[9px] font-semibold transition" style={{ borderColor: active ? effectiveAccent : `${effectiveAccent}44`, backgroundColor: active ? `${effectiveAccent}22` : cardSurface, color: effectivePrimary }}>{filter.label}</button>; })}</div>

    <div className="mb-2 flex items-center justify-end text-[9px] font-semibold" style={{ color: cardInk }}><span>{filtered.length} {filtered.length === 1 ? "option" : "options"}</span></div>
    {group === "services" ? <div className="min-w-0 overflow-hidden [touch-action:pan-y]" role="tabpanel" aria-label={`${activeCategory || "All services"} options`} onPointerDown={startServiceCategorySwipe} onPointerMove={moveServiceCategorySwipe} onPointerUp={finishServiceCategorySwipe} onPointerCancel={cancelServiceCategorySwipe} onClickCapture={(event) => { if (suppressSwipeClick.current) { event.preventDefault(); event.stopPropagation(); suppressSwipeClick.current = false; } }}>
      <div className="flex" style={{ width: `${swipeSlides.length * 100}%`, transform: `translate3d(calc(-${activeSwipeIndex * categorySlideWidth}% + ${categoryDragOffset}px), 0, 0)`, transition: categoryDragging ? "none" : "transform 380ms cubic-bezier(0.22, 0.61, 0.36, 1)" }}>
        {swipeSlides.map((category, categoryIndex) => {
          const slideItems = filteredByBadge.filter((item) => matchesCategory(item, category));
          const isActiveSlide = categoryIndex === activeSwipeIndex;
          return <div key={category || "all-services"} aria-hidden={!isActiveSlide} inert={!isActiveSlide} className="shrink-0" style={{ width: `${categorySlideWidth}%` }}>
            {slideItems.length ? <div className={layout === "grid" ? "grid grid-cols-2 gap-2.5" : "space-y-2.5"}>{slideItems.map(renderServiceCard)}</div> : <div className="rounded-2xl border border-dashed p-5 text-center text-xs" style={{ borderColor: `${effectiveAccent}66`, color: cardInk }}>No matching options. Try another category or clear the filter.</div>}
          </div>;
        })}
      </div>
    </div> : filtered.length ? <div className={layout === "grid" ? "grid grid-cols-2 gap-2.5" : "space-y-2.5"}>{filtered.map(renderServiceCard)}</div> : <div className="rounded-2xl border border-dashed p-5 text-center text-xs" style={{ borderColor: `${effectiveAccent}66`, color: cardInk }}>No matching options. Try another category or clear the filter.</div>}

    <div className="sticky bottom-0 z-30 -mx-4 mt-3 border-t px-3 py-2.5 shadow-[0_-8px_24px_rgba(28,25,23,0.12)] backdrop-blur sm:-mx-6 sm:px-4" style={{ backgroundColor: `${cardSurface}F2`, borderColor: `${effectiveAccent}66` }}>
      <div className="mx-auto flex max-w-3xl items-center gap-2"><div className="min-w-0 flex-1"><p className="truncate text-[10px] font-bold" style={{ color: effectivePrimary }}>{preset.selectionTitle} · {selectedCount} {selectedCount === 1 ? "item" : "items"} selected</p><p className="truncate text-[9px] opacity-70" style={{ color: cardInk }}>{selectedCount ? "Review your selection and confirm availability." : "Choose an option to begin."}</p></div><button type="button" onClick={openSelectedOrFirst} disabled={!items.length} className="min-h-10 shrink-0 rounded-xl px-3 text-[9px] font-bold disabled:opacity-50" style={{ backgroundColor: effectiveAccent, color: getReadableTextColor(effectiveAccent) }}>Check Availability →</button></div>
    </div>

    {selected && selectedDetails && typeof document !== "undefined" ? createPortal(<div className="fixed inset-0 z-[250] flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4" role="presentation" onClick={closeDetails}>
      <section role="dialog" aria-modal="true" aria-label={`${selected.name} details`} onClick={(event) => event.stopPropagation()} className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] border shadow-2xl sm:rounded-[28px]" style={{ backgroundColor: cardSurface, borderColor: `${effectiveAccent}66`, color: cardInk }}>
        <header className="flex shrink-0 items-start justify-between gap-3 px-4 pb-2 pt-4"><div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: effectivePrimary }}>{group === "custom" ? "Offering details" : "Service details"}</p><h2 className="mt-1 text-lg font-semibold">{selected.name}</h2><p className="mt-1 text-xs font-bold" style={{ color: effectivePrimary }}>{selectedDetails.price}</p></div><button type="button" onClick={closeDetails} aria-label="Close details" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border text-xl" style={{ borderColor: `${effectiveAccent}66` }}>×</button></header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          {selectedPhotos.length ? <div className="relative mt-2 overflow-hidden rounded-2xl border" style={{ borderColor: `${effectiveAccent}44`, backgroundColor: `${effectivePrimary}08` }}><div className="aspect-[16/10] w-full"><img src={selectedPhotos[selectedPhoto % selectedPhotos.length]} alt={`${selected.name} photo ${selectedPhoto + 1} of ${selectedPhotos.length}`} className="h-full w-full object-cover object-center transition-opacity duration-300" /></div>{selectedPhotos.length > 1 ? <><button type="button" aria-label="Previous photo" onClick={() => movePhoto(-1)} className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-2xl text-white">‹</button><button type="button" aria-label="Next photo" onClick={() => movePhoto(1)} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-2xl text-white">›</button></> : null}</div> : null}
          {selectedPhotos.length ? <div className="mt-2 flex items-center justify-between gap-3"><p className="text-[9px] font-semibold opacity-70">Photo {selectedPhoto + 1} of {selectedPhotos.length} · {selected.name}</p><div className="flex items-center gap-1.5" aria-label="Choose photo">{selectedPhotos.map((photo, index) => <button key={`${photo}-${index}`} type="button" onClick={() => { detailPhotoPauseUntil.current = Date.now() + 5000; setSelectedPhoto(index); }} aria-label={`Show photo ${index + 1}`} aria-pressed={selectedPhoto === index} className="h-2 w-2 rounded-full" style={{ backgroundColor: selectedPhoto === index ? effectivePrimary : `${effectiveAccent}55` }} />)}</div></div> : null}
          <section className="mt-4"><h3 className="text-[10px] font-bold uppercase tracking-wide opacity-70">Overview</h3><ul className="mt-2 space-y-1.5 text-xs leading-5">{selectedDetails.overview.map((line, index) => <li key={`${index}-${line}`} className="flex gap-2"><span className="font-bold" style={{ color: effectivePrimary }}>✓</span><span>{line}</span></li>)}</ul></section>
          {selectedDetails.metadata.length || selectedDetails.tags.length ? <section className="mt-4"><h3 className="text-[10px] font-bold uppercase tracking-wide opacity-70">{group === "custom" ? "Included / specifications" : "Service details"}</h3>{selectedDetails.metadata.length ? <dl className="mt-2 grid grid-cols-2 gap-2">{selectedDetails.metadata.map((entry) => <div key={entry.label} className="rounded-xl border p-2.5" style={{ borderColor: `${effectiveAccent}44`, backgroundColor: cardSurface }}><dt className="text-[8px] font-bold uppercase tracking-wide opacity-65">{entry.label}</dt><dd className="mt-1 break-words text-[10px] font-semibold">{entry.value}</dd></div>)}</dl> : null}{selectedDetails.tags.length ? <div className="mt-2 flex flex-wrap gap-1.5">{selectedDetails.tags.map((value) => <span key={value} className="rounded-full px-2.5 py-1.5 text-[9px] font-semibold" style={{ backgroundColor: `${effectiveAccent}1D`, color: effectivePrimary }}>{value}</span>)}</div> : null}</section> : null}
          {variantGroups.length ? <section className="mt-4 space-y-3"><h3 className="text-[10px] font-bold uppercase tracking-wide opacity-70">Choose options</h3>{variantGroups.map(({ label, options }) => <div key={label}><p className="mb-1.5 text-[9px] font-semibold">{label}</p><div className="flex flex-wrap gap-1.5">{options.map((option) => { const active = selectedVariants[label] === option; return <button key={option} type="button" aria-pressed={active} onClick={() => setSelectedVariants((current) => ({ ...current, [label]: option }))} className="rounded-full border px-2.5 py-1.5 text-[9px] font-semibold" style={{ borderColor: active ? effectivePrimary : `${effectiveAccent}66`, backgroundColor: active ? effectivePrimary : cardSurface, color: active ? getReadableTextColor(effectivePrimary) : cardInk }}>{option}</button>; })}</div></div>)}</section> : null}
          <div className="mt-4 grid grid-cols-2 gap-2"><label className="text-[9px] font-bold uppercase tracking-wide opacity-70">{preset.dateLabel ?? "Preferred date"}<input type="date" className="mt-1 w-full rounded-lg border bg-transparent px-2 py-2 text-xs font-normal" style={{ borderColor: `${effectiveAccent}66`, color: cardInk }} /></label><label className="text-[9px] font-bold uppercase tracking-wide opacity-70">{preset.timeLabel ?? "Preferred time"}<input type="time" className="mt-1 w-full rounded-lg border bg-transparent px-2 py-2 text-xs font-normal" style={{ borderColor: `${effectiveAccent}66`, color: cardInk }} /></label></div>
        </div>
        <footer className="shrink-0 border-t p-3" style={{ borderColor: `${effectiveAccent}44`, backgroundColor: cardSurface }}><button type="button" disabled={selected.isAvailable === false} onClick={() => { toggleRequestItem(selected); setRequestSent(true); }} className="min-h-11 w-full rounded-xl px-3 text-xs font-bold disabled:opacity-50" style={{ backgroundColor: effectiveAccent, color: getReadableTextColor(effectiveAccent) }}>{requestItems.includes(keyOf(selected)) ? "Selected · Update request" : preset.action}</button>{requestSent ? <p role="status" className="mt-2 rounded-lg px-2 py-1.5 text-center text-[10px] font-semibold" style={{ backgroundColor: `${effectiveAccent}1D`, color: effectivePrimary }}>Added to your request. The business will confirm availability before any payment.</p> : null}</footer>
      </section>
    </div>, document.body) : null}
  </>;
}

function ServicesGrid({ items: rawItems, currencyPrice, effectiveAccent, effectivePrimary }: { items: CafeItem[]; currencyPrice: (item: CafeItem) => string; effectiveAccent: string; effectivePrimary: string }) {
  const items = normalizePreviewItems(rawItems);
  const [activeNeed, setActiveNeed] = useState("");
  const [selected, setSelected] = useState<CafeItem | null>(null);
  const [requestSent, setRequestSent] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const serviceText = (item: CafeItem) => [item.name, item.category, item.description, ...(item.dynamicAttributes?.filters ?? []), ...item.originTags ?? [], ...item.moodTags ?? []].filter(Boolean).join(" ");
  const suggestedNeeds = ["Checkup", "Fitness Plan", "Repair", "Consultation"];
  const needs = [...new Set([...suggestedNeeds, ...items.flatMap((item) => item.dynamicAttributes?.filters ?? [])])].slice(0, 8);
  const filtered = activeNeed ? items.filter((item) => serviceText(item).toLowerCase().includes(activeNeed.toLowerCase())) : items;
  const details = (item: CafeItem) => {
    const variants = item.dynamicAttributes?.variants ?? {};
    const slots = item.dynamicAttributes?.slots ?? {};
    const duration = variants.duration?.[0] ?? variants.Duration?.[0] ?? variants.programLength?.[0] ?? variants.length?.[0] ?? slots.duration?.[0] ?? (serviceText(item).match(/\d+\s*(?:min(?:ute)?s?|hours?|weeks?)/i)?.[0] ?? "By consultation");
    const preparation = [...(slots.preparation ?? []), ...(slots.prep ?? []), ...(item.description ? [item.description] : [])].filter(Boolean).slice(0, 2);
    const checklistEntries = Object.entries(item.dynamicAttributes?.checklists ?? {}).filter(([, value]) => value).map(([key]) => key);
    const checklist = [...new Set([...checklistEntries, "Share your goals or symptoms", "Confirm your preferred time"])].slice(0, 3);
    const numericPrice = typeof item.priceETB === "number" ? item.priceETB : Number(String(item.priceETB).replace(/[^\d.]/g, ""));
    return { duration, preparation: preparation.length ? preparation : ["Bring any relevant notes or documents."], checklist, price: Number.isFinite(numericPrice) && numericPrice > 0 ? currencyPrice(item) : "Quote / Consultation" };
  };
  const openRequest = (item: CafeItem) => { setSelected(item); setRequestSent(false); setChecked({}); };
  return <>
    <section className="mb-3 rounded-2xl border border-violet-100 bg-violet-50 p-3">
      <div className="flex items-center justify-between gap-2"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-violet-900">What do you need?</p><span className="text-[10px] text-violet-800">{filtered.length} matches</span></div>
      <div className="mt-2 flex flex-wrap gap-1.5">{needs.map((need) => <button key={need} type="button" aria-pressed={activeNeed === need} onClick={() => setActiveNeed((current) => current === need ? "" : need)} className={`rounded-full border px-2.5 py-1.5 text-[9px] font-semibold ${activeNeed === need ? "border-violet-900 bg-violet-900 text-white" : "border-violet-200 bg-white text-violet-900"}`}>{need}</button>)}{activeNeed ? <button type="button" onClick={() => setActiveNeed("")} className="rounded-full px-2 py-1.5 text-[9px] font-bold text-violet-800 underline">Clear</button> : null}</div>
    </section>
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">{filtered.map((item) => { const detail = details(item); return <article key={dishLikeKey(item)} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"><DishPhotoGallery name={item.name} urls={dishPhotos(item)} showControls={false} itemLabel="Service" /><div className="p-3"><div className="flex items-start justify-between gap-2"><h3 className="text-sm font-semibold text-stone-900">{item.name || "Service"}</h3><span className="whitespace-nowrap rounded-full bg-violet-50 px-2 py-1 text-[9px] font-bold text-violet-900">{detail.price}</span></div><p className="mt-1 text-[10px] font-semibold text-stone-500">Estimated duration / program: {detail.duration}</p><p className="mt-2 text-[11px] leading-5 text-stone-600"><span className="font-bold text-stone-700">Prepare:</span> {detail.preparation.join(" · ")}</p><button type="button" onClick={() => openRequest(item)} className="mt-3 min-h-10 w-full rounded-xl px-3 text-[10px] font-bold" style={{ backgroundColor: effectiveAccent, color: getReadableTextColor(effectiveAccent) }}>{detail.price === "Quote / Consultation" ? "Request a quote / consultation" : "Request a booking"}</button></div></article>; })}</div>
    {!filtered.length ? <div className="rounded-xl border border-dashed border-stone-300 p-5 text-center text-xs text-stone-500">No services match that need yet. Try Consultation or clear the filter.</div> : null}
    <section className="mt-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-3"><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-900">Pre-Visit Checklist</p><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-[10px] text-emerald-950"><span>• Share your goal or symptoms</span><span>• Confirm a preferred time</span><span>• Bring relevant documents</span></div></section>
    {selected ? (() => { const detail = details(selected); return <div className="fixed inset-0 z-[110] flex items-end justify-center bg-slate-950/45 sm:items-center sm:p-4" role="presentation" onClick={() => setSelected(null)}><section role="dialog" aria-modal="true" aria-label={`${selected.name} service request`} onClick={(event) => event.stopPropagation()} className="max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-white p-5 shadow-2xl sm:rounded-[28px]"><div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-stone-500">Direct service request</p><h2 className="mt-1 text-xl font-semibold text-stone-900">{selected.name}</h2><p className="mt-1 text-sm font-bold" style={{ color: effectivePrimary }}>{detail.duration} · {detail.price}</p></div><button type="button" onClick={() => setSelected(null)} aria-label="Close service request" className="grid h-9 w-9 place-items-center rounded-full border border-stone-200 text-lg">×</button></div><div className="mt-4 grid grid-cols-2 gap-2"><label className="text-[10px] font-bold uppercase tracking-wide text-stone-500">Preferred date<input type="date" className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-normal text-stone-800" /></label><label className="text-[10px] font-bold uppercase tracking-wide text-stone-500">Preferred time<input type="time" className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-normal text-stone-800" /></label></div><label className="mt-3 block text-[10px] font-bold uppercase tracking-wide text-stone-500">Contact details<input type="text" placeholder="Name and phone / email" className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-normal text-stone-800" /></label><label className="mt-3 block text-[10px] font-bold uppercase tracking-wide text-stone-500">Notes<textarea rows={2} placeholder="Tell us what you need" className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-normal text-stone-800" /></label><div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3"><p className="text-[9px] font-bold uppercase tracking-wide text-emerald-900">Pre-visit checklist</p>{detail.checklist.map((entry) => <label key={entry} className="mt-2 flex items-center gap-2 text-[10px] text-emerald-950"><input type="checkbox" checked={Boolean(checked[entry])} onChange={() => setChecked((current) => ({ ...current, [entry]: !current[entry] }))} />{entry}</label>)}</div><button type="button" onClick={() => setRequestSent(true)} className="mt-4 min-h-11 w-full rounded-xl text-xs font-bold" style={{ backgroundColor: effectiveAccent, color: getReadableTextColor(effectiveAccent) }}>{detail.price === "Quote / Consultation" ? "Send consultation request" : "Send booking request"}</button>{requestSent ? <p role="status" className="mt-2 rounded-lg bg-emerald-50 p-2 text-[10px] font-semibold text-emerald-800">Request received — we will contact you to confirm. No payment is taken here.</p> : null}</section></div>; })() : null}
  </>;
}

export default function CafeLivePreview({ title, description, brandName, logoUrl, accentColor, cafe: rawCafe, items: rawItems, preview = false, shareUrl, publicHeroTall = false, shellLabels }: Props) {
  const cafe = normalizePreviewCafe(rawCafe);
  const items = normalizePreviewItems(rawItems);
  const { locale } = useI18n();
  const isBeauty = shellLabels?.beauty === true;
  const isRetail = shellLabels?.retail === true;
  const itemCategories = useMemo(() => [...new Set(items.map((item) => item.category.trim()).filter(Boolean))], [items]);
  const categories = useMemo(() => {
    if (!isBeauty && !isRetail) return itemCategories;
    const savedOrder = cafe.categoryOrder.filter((category, index, order) => itemCategories.includes(category) && order.indexOf(category) === index);
    return [...savedOrder, ...itemCategories.filter((category) => !savedOrder.includes(category))];
  }, [cafe.categoryOrder, isBeauty, isRetail, itemCategories]);
  const [activeCategory, setActiveCategory] = useState("");
  const [orderSheetOpen, setOrderSheetOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactExpanded, setContactExpanded] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  const categorySwipeStart = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const contactDragStart = useRef<{ y: number; pointerId: number } | null>(null);
  const suppressSlideClick = useRef(false);
  const [categoryDragOffset, setCategoryDragOffset] = useState(0);
  const [categoryDragging, setCategoryDragging] = useState(false);
  const [theme, setTheme] = useState<VisitorTheme>("light");
  const [wifiVisible, setWifiVisible] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const itemLikeKeys = useMemo(() => items.map((item) => dishLikeKey(item)), [items]);
  const { likedItems, likeCounts, likesLoaded, toggleLike } = useMenuLikes(itemLikeKeys, !preview);
  const [activeMoodFilter, setActiveMoodFilter] = useState(cafe.moodFilters?.[0] ?? cafe.moodFilter ?? "");
  const [beautySearchQuery, setBeautySearchQuery] = useState("");
  const [activePromoIndex, setActivePromoIndex] = useState(0);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState("");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [sharedOrder, setSharedOrder] = useState(false);
  const [tasteMemory, setTasteMemory] = useState<Record<string, number>>({});
  const [selectedModifiers, setSelectedModifiers] = useState<Record<string, string>>({});
  const promoSlides = useMemo(() => cafe.promoBanners.filter((banner) => banner.title.trim() || banner.text.trim() || banner.imageUrl.trim()), [cafe.promoBanners]);
  const active = categories.includes(activeCategory) ? activeCategory : categories[0] ?? "";
  const activeCategoryIndex = Math.max(0, categories.indexOf(active));
  const categorySlides = categories.length ? categories : [""];
  const categorySlideWidth = 100 / categorySlides.length;
  const categoryStripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isRetail) return;
    categoryStripRef.current?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [activeCategory, activeCategoryIndex, isRetail]);
  const cartItems = items.filter((item) => (quantities[item.name] ?? 0) > 0);
  const enabledPaymentMethods = cafe.paymentMethods.filter((method) => method.enabled);
  const selectedPaymentMethod = enabledPaymentMethods.find((method) => method.id === selectedPaymentMethodId) ?? enabledPaymentMethods[0];
  const phone = cafe.contactPhone.trim() || cafe.conciergePhone.trim();
  const profileSocialLinks = cafeSocialPresets.flatMap((preset) => {
    const raw = cafe.socialProfiles?.[preset] ?? "";
    const url = raw.trim() ? normalizeVCardSocialUrl(preset as VCardSocialPreset, raw) : "";
    return url ? [{ platform: preset, label: cafeSocialLabels[preset], url }] : [];
  });
  const visibleSocialLinks = [...cafe.socialLinks, ...(cafe.customSocialLinks ?? []), ...profileSocialLinks].filter((link, index, links) => link.url.trim() && links.findIndex((candidate) => candidate.url.trim() === link.url.trim()) === index);
  const brandPrimary = (cafe.brandPrimaryColor || accentColor || "#14532D").toUpperCase();
  const brandAccent = (cafe.brandAccentColor || accentColor || "#D97706").toUpperCase();
  const brandSurface = (cafe.brandSurfaceColor || "#FBFAF7").toUpperCase();
  const brandInk = (cafe.brandTextColor || "#292524").toUpperCase();
  const effectivePrimary = /^#[\da-f]{6}$/i.test(brandPrimary) ? brandPrimary : "#14532D";
  const effectiveAccent = /^#[\da-f]{6}$/i.test(brandAccent) ? brandAccent : "#D97706";
  const effectiveSurface = /^#[\da-f]{6}$/i.test(brandSurface) ? brandSurface : "#FBFAF7";
  const visibleSurface = !preview && theme === "dark" ? "#171815" : effectiveSurface;
  const whiteCardSurface = !preview && theme === "dark" ? "#252722" : "#FFFFFF";
  const surfaceInk = safeInk(brandInk, visibleSurface);
  const whiteCardInk = safeInk(brandInk, whiteCardSurface);
  const primaryInk = safeInk(brandInk, effectivePrimary);
  const accentInk = safeInk(brandInk, effectiveAccent);
  const shellMenuLabel = shellLabels?.menuLabel ?? "Cafe menu";
  const shellCtaLabel = shellLabels?.ctaLabel ?? "View Menu";
  const shellOrderLabel = shellLabels?.orderLabel ?? "Order to Table";
  const shellPickupLabel = shellLabels?.pickupLabel ?? "Counter Pickup";
  const shellCallLabel = shellLabels?.callLabel ?? "Call Barista";
  const shellStatusLabel = shellLabels?.statusLabel ?? "Barista status";
  const shellCommunityLabel = shellLabels?.communityLabel ?? "Community at the cafe";
  const shellMenuTitle = shellLabels?.menuTitle ?? "Menu";
  const shellMenuEyebrow = shellLabels?.menuEyebrow ?? "THE KITCHEN";
  const shellContactTitle = shellLabels?.contactTitle ?? "Contact the cafe";
  const shellOrderSheetTitle = shellLabels?.orderSheetTitle ?? "Table order";
  const shellItemName = shellLabels?.itemName ?? "Dish name";
  const shellItemEmpty = shellLabels?.itemEmpty ?? "Your dishes will appear here.";
  const shellCategoriesEmpty = shellLabels?.categoriesEmpty ?? "Add dishes to see menu categories";
  const shellAddLabel = shellLabels?.addLabel ?? "Add";
  const shellDrawerLabel = shellLabels?.drawerLabel ?? "Cafe menu";
  const shellNavLabel = shellLabels?.navLabel ?? "Cafe navigation";
  const shellCategoriesLabel = shellLabels?.categoriesLabel ?? "Menu categories";
  const shellCloseLabel = shellLabels?.closeLabel ?? "Close order sheet";
  const shellTableLabel = shellLabels?.tableLabel ?? "Table number";
  const shellSharedLabel = shellLabels?.sharedLabel ?? "Shared table / split order";
  const shellSharedNote = shellLabels?.sharedNote ?? "Let the cafe know this order should be shared with your table.";
  const shellCartEmpty = shellLabels?.cartEmpty ?? (shellLabels?.beauty ? "Choose a service to request an appointment." : "Choose a dish and add it to your table order.");
  const shellPaymentLabel = shellLabels?.paymentLabel ?? "Choose payment method";
  const shellConfirmLabel = shellLabels?.confirmLabel ?? "Confirm order";
  const shellPayLabel = shellLabels?.payLabel ?? "Pay now";
  const shellAgainLabel = shellLabels?.againLabel ?? "{shellAgainLabel}";
  const shellHeroLabel = shellLabels?.heroLabel ?? "Cafe hero cover";
  const shellSocialLabel = shellLabels?.socialLabel ?? "Cafe social profiles";
  const shellPromoLabel = shellLabels?.promoLabel ?? "Cafe promotions";
  const shellEventFallback = shellLabels?.eventFallback ?? "Cafe event";
  const shellBrandFallback = shellLabels?.brandFallback ?? "Your cafe name";
  const shellModeLabel = shellLabels?.modeLabel ?? (shellLabels?.services ? "Service layout" : cafe.serviceMode === "SIGNATURE" ? "Specialty coffee" : cafe.serviceMode === "COUNTER" ? "Counter service" : "Cafe menu");
  const shellFilterLabel = shellLabels?.filterLabel ?? "Mood & caffeine";
  const shellActionMode = shellLabels?.actionMode ?? "order";
  const isInquiry = shellActionMode === "inquiry";
  const isBeautySalonControls = isBeauty && /salon|barber/i.test([shellLabels?.callLabel, shellLabels?.statusLabel].filter(Boolean).join(" "));
  const showSalonAvailability = !isBeauty || isBeautySalonControls;
  const isHospitality = shellLabels?.hospitality === true;
  const isServices = shellLabels?.services === true;
  const mainPageSocialLinks = cafeSocialPresets.flatMap((preset) => {
    if (cafe.socialMainPage?.[preset] !== true) return [];
    const rawProfile = cafe.socialProfiles?.[preset] ?? "";
    const builtUrl = rawProfile.trim() ? normalizeVCardSocialUrl(preset as VCardSocialPreset, rawProfile) : "";
    const legacyLink = visibleSocialLinks.find((link) => link.platform.trim().toLowerCase() === cafeSocialLabels[preset].toLowerCase());
    const url = builtUrl || legacyLink?.url || "";
    return url ? [{ preset, label: cafeSocialLabels[preset], url }] : [];
  });
  const hasExplicitMainPageSocialFlags = Boolean(cafe.socialMainPage && Object.keys(cafe.socialMainPage).length);
  const displayedMainPageSocialLinks = shellLabels?.beauty && !mainPageSocialLinks.length && !hasExplicitMainPageSocialFlags
    ? visibleSocialLinks.map((link) => ({ preset: socialIconForPlatform(link.platform), label: link.label.trim() || link.platform.trim() || "Link", url: link.url.trim() }))
    : mainPageSocialLinks;
  const callHref = phone ? `tel:${phone.replace(/[^+\d]/g, "")}` : "";
  const supportPhone = process.env.NEXT_PUBLIC_FAIDATECH_PHONE?.trim() || "+251975498916";
  const supportPhoneHref = `tel:${supportPhone.replace(/[^+\d]/g, "")}`;
  const emailHref = cafe.contactEmail.trim() ? `mailto:${cafe.contactEmail.trim()}` : "";
  const mapHref = cafe.address.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cafe.address)}` : "";
  const currencyPrice = (item: CafeItem) => {
    const currency = (item.currency || "ETB").toUpperCase();
    try { return new Intl.NumberFormat(localeMetadata[locale].formattingLocale, { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(item.priceETB)); }
    catch { return `${currency} ${Number(item.priceETB).toFixed(2)}`; }
  };

  useEffect(() => {
    if (preview) return;
    const shell = document.querySelector<HTMLElement>(".public-visitor-theme");
    shell?.classList.add("cafe-visitor-mode");
    return () => shell?.classList.remove("cafe-visitor-mode");
  }, [preview]);

  useEffect(() => {
    if (preview) return;
    try {
      const savedTheme = window.localStorage.getItem(PUBLIC_THEME_KEY);
      if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
    } catch {
      // Keep the default light theme when storage is unavailable.
    }
  }, [preview]);

  useEffect(() => {
    if (preview) return;
    document.documentElement.dataset.publicVisitorTheme = theme;
    const shell = document.querySelector<HTMLElement>(".public-visitor-theme");
    if (shell) shell.dataset.publicTheme = theme;
  }, [preview, theme]);

  useEffect(() => {
    setActivePromoIndex((current) => promoSlides.length ? current % promoSlides.length : 0);
    if (promoSlides.length < 2) return;
    const timer = window.setInterval(() => setActivePromoIndex((current) => (current + 1) % promoSlides.length), 5000);
    return () => window.clearInterval(timer);
  }, [promoSlides.length]);

  useEffect(() => {
    if (!settingsOpen) return;
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !settingsRef.current?.contains(event.target)) setSettingsOpen(false);
    };
    const dismissOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setSettingsOpen(false); };
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [settingsOpen]);

  const toggleTheme = () => {
    const nextTheme: VisitorTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.publicVisitorTheme = nextTheme;
    const shell = document.querySelector<HTMLElement>(".public-visitor-theme");
    if (shell) shell.dataset.publicTheme = nextTheme;
    try { window.localStorage.setItem(PUBLIC_THEME_KEY, nextTheme); } catch { /* theme still changes for this page */ }
  };

  const openReservation = () => {
    if (callHref) window.location.href = callHref;
  };
  const changeQuantity = (name: string, by: number) => setQuantities((current) => ({ ...current, [name]: Math.max(0, (current[name] ?? 0) + by) }));
  const continueOrder = () => {
    const nextTaste = Object.fromEntries(cartItems.map((item) => [item.name, quantities[item.name] ?? 0]));
    setTasteMemory(nextTaste);
    try { window.localStorage.setItem(CAFE_TASTE_KEY, JSON.stringify(nextTaste)); } catch { /* keep current visit memory */ }
    if (selectedPaymentMethod?.link) window.open(selectedPaymentMethod.link, "_blank", "noopener,noreferrer");
    setOrderSheetOpen(false);
  };
  const scrollMenuToTop = () => {
    requestAnimationFrame(() => {
      const menu = document.getElementById("cafe-menu");
      if (!menu) return;
      const previewScroller = menu.closest<HTMLElement>(".cafe-preview-scroll");
      if (previewScroller) {
        const top = previewScroller.scrollTop + menu.getBoundingClientRect().top - previewScroller.getBoundingClientRect().top;
        previewScroller.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      } else {
        window.scrollTo({ top: Math.max(0, window.scrollY + menu.getBoundingClientRect().top - 76), behavior: "smooth" });
      }
    });
  };
  const goToMenuCategory = (category: string) => {
    setActiveCategory(category);
    setDrawerOpen(false);
    scrollMenuToTop();
  };
  const startCategorySwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (categories.length < 2 || event.pointerType === "mouse" || (event.pointerType !== "touch" && event.pointerType !== "pen" && event.button !== 0)) return;
    categorySwipeStart.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
    setCategoryDragOffset(0);
    setCategoryDragging(false);
  };
  const moveCategorySwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = categorySwipeStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaY) > 10 && Math.abs(deltaY) > Math.abs(deltaX) * 1.2) {
      categorySwipeStart.current = null;
      setCategoryDragOffset(0);
      setCategoryDragging(false);
      return;
    }
    if (Math.abs(deltaX) > 3) {
      setCategoryDragging(true);
      const atEdge = (activeCategoryIndex === 0 && deltaX > 0) || (activeCategoryIndex === categories.length - 1 && deltaX < 0);
      setCategoryDragOffset(atEdge ? deltaX * 0.28 : deltaX);
    }
  };
  const finishCategorySwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = categorySwipeStart.current;
    categorySwipeStart.current = null;
    if (!start || start.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    const changedSlide = Math.abs(deltaX) >= 64 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25;
    if (Math.abs(deltaX) > 8) {
      suppressSlideClick.current = true;
      window.setTimeout(() => { suppressSlideClick.current = false; }, 0);
    }
    if (changedSlide) {
      const nextIndex = Math.max(0, Math.min(categories.length - 1, activeCategoryIndex + (deltaX < 0 ? 1 : -1)));
      if (nextIndex !== activeCategoryIndex) {
        setActiveCategory(categories[nextIndex]);
        scrollMenuToTop();
      }
    }
    setCategoryDragOffset(0);
    setCategoryDragging(false);
  };
  const cancelCategorySwipe = () => {
    categorySwipeStart.current = null;
    setCategoryDragOffset(0);
    setCategoryDragging(false);
  };
  const categoryStrip = <div ref={categoryStripRef} className={`sticky ${preview ? "top-0" : "top-14"} z-40 -mx-4 min-w-0 touch-pan-x flex flex-nowrap gap-2 overflow-x-auto overscroll-x-contain scroll-smooth px-4 py-1.5 shadow-sm [-webkit-overflow-scrolling:touch] sm:-mx-6 sm:px-6`} style={{ backgroundColor: visibleSurface }} role="tablist" aria-label={shellCategoriesLabel}>
    {categories.map((category) => <button key={category} type="button" role="tab" aria-selected={active === category} onClick={(event) => { setActiveCategory(category); event.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); scrollMenuToTop(); }} className="shrink-0 snap-center whitespace-nowrap rounded-full border px-3.5 py-2 text-[10px] font-semibold transition" style={active === category ? { backgroundColor: effectivePrimary, borderColor: effectivePrimary, color: primaryInk } : { backgroundColor: whiteCardSurface, borderColor: effectiveAccent, color: whiteCardInk }}>{category}</button>)}
    {!categories.length ? <span className="text-xs text-stone-400">{shellCategoriesEmpty}</span> : null}
  </div>;
  const startContactSheetDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    contactDragStart.current = { y: event.clientY, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const finishContactSheetDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = contactDragStart.current;
    contactDragStart.current = null;
    if (!start || start.pointerId !== event.pointerId) return;
    const deltaY = event.clientY - start.y;
    if (deltaY < -48) setContactExpanded(true);
    else if (deltaY > 48) setContactExpanded(false);
  };
  const cancelContactSheetDrag = () => { contactDragStart.current = null; };

  const frameClass = preview && isRetail
    ? "mx-auto flex h-full min-h-0 w-full min-w-0 max-w-[408px] flex-col overflow-hidden rounded-[24px] border-[5px] border-slate-900 shadow-2xl"
    : preview
      ? "mx-auto flex h-[min(88dvh,860px)] w-auto max-w-[408px] aspect-[9/19] flex-col overflow-hidden rounded-[32px] border-[6px] border-slate-900 bg-white shadow-2xl lg:h-full lg:max-h-[860px]"
    : "cafe-public-view relative mx-auto min-h-screen w-full max-w-5xl overflow-visible text-stone-900";

  return <>
    {!preview ? <style jsx global>{`
      .public-visitor-theme:has(.cafe-public-view) { max-width: none !important; padding: 0 !important; }
      .public-visitor-theme:has(.cafe-public-view) > header,
      .public-visitor-theme:has(.cafe-public-view) > .public-theme-toggle-row { display: none !important; }
      .public-visitor-theme.cafe-visitor-mode { max-width: none !important; padding: 0 !important; }
      .public-visitor-theme.cafe-visitor-mode > header,
      .public-visitor-theme.cafe-visitor-mode > .public-theme-toggle-row { display: none !important; }
      .public-visitor-theme[data-public-theme="dark"] .cafe-public-view { background: #171815 !important; color: #f5f5f4 !important; }
      .public-visitor-theme[data-public-theme="dark"] .cafe-public-view [class~="bg-white"],
      .public-visitor-theme[data-public-theme="dark"] .cafe-public-view [class~="bg-white/95"],
      .public-visitor-theme[data-public-theme="dark"] .cafe-public-view [class*="bg-[#fbfaf7]"] { background-color: #252722 !important; }
      .public-visitor-theme[data-public-theme="dark"] .cafe-public-view [class~="bg-stone-200"] { background-color: #252722 !important; }
      .public-visitor-theme[data-public-theme="dark"] .cafe-public-view [class~="text-stone-900"],
      .public-visitor-theme[data-public-theme="dark"] .cafe-public-view [class~="text-stone-800"],
      .public-visitor-theme[data-public-theme="dark"] .cafe-public-view [class~="text-stone-700"] { color: #f5f5f4 !important; }
      .public-visitor-theme[data-public-theme="dark"] .cafe-public-view [class~="text-stone-600"],
      .public-visitor-theme[data-public-theme="dark"] .cafe-public-view [class~="text-stone-500"] { color: #c9c9c4 !important; }
      .public-visitor-theme[data-public-theme="dark"] .cafe-public-view [class*="border-stone-"] { border-color: #454740 !important; }
      @keyframes cafe-view-splash { 0%, 72% { opacity: 1; visibility: visible; } 100% { opacity: 0; visibility: hidden; pointer-events: none; } }
      @keyframes cafe-view-logo { 0% { opacity: .65; transform: scale(.94); } 24% { opacity: 1; transform: scale(1); } 74% { opacity: 1; transform: scale(1.02); } 100% { opacity: 0; transform: scale(1.06); } }
      .cafe-view-splash { animation: cafe-view-splash 2.95s cubic-bezier(.22,.61,.36,1) forwards; }
      .cafe-view-splash-logo { animation: cafe-view-logo 2.95s cubic-bezier(.22,.61,.36,1) forwards; }
      @media (prefers-reduced-motion: reduce) { .cafe-view-splash, .cafe-view-splash-logo { animation-duration: .01ms; } }
      .cafe-preview-scroll { scrollbar-width: none; -ms-overflow-style: none; scroll-behavior: smooth; -webkit-overflow-scrolling: touch; }
      .cafe-preview-scroll::-webkit-scrollbar { display: none; width: 0; height: 0; }
    `}</style> : null}
    {preview ? <style jsx global>{`
      .cafe-preview-scroll { scrollbar-width: none; -ms-overflow-style: none; scroll-behavior: smooth; -webkit-overflow-scrolling: touch; }
      .cafe-preview-scroll::-webkit-scrollbar { display: none; width: 0; height: 0; }
    `}</style> : null}
    {!preview ? <div className="cafe-view-splash fixed inset-0 z-[200] grid place-items-center bg-white" aria-hidden="true"><div className="cafe-view-splash-logo px-4 text-center"><FaidatechSystemMark size={152} theme="light" animate title="FaiDATech" className="h-auto w-[min(84vw,50rem)]" /></div></div> : null}
    <div id={preview ? "cafe-preview" : undefined} className={frameClass} style={{ backgroundColor: visibleSurface, color: surfaceInk }}>
      {!preview ? <div ref={settingsRef} className="fixed left-3 right-3 top-3 z-[70] flex items-start gap-2">
        <button type="button" aria-label={settingsOpen ? "Close display controls" : "Open display controls"} aria-expanded={settingsOpen} onClick={() => setSettingsOpen((open) => !open)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-stone-200 bg-white/95 text-stone-700 shadow-lg backdrop-blur transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-700">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path strokeLinecap="round" strokeLinejoin="round" d="m19.4 15 .1.1 1.2.9-1.2 2.1-1.5-.6a8 8 0 0 1-1.6.9l-.3 1.6h-2.4l-.3-1.6a8 8 0 0 1-1.6-.9l-1.5.6-1.2-2.1 1.2-.9a7 7 0 0 1 0-1.8l-1.2-.9 1.2-2.1 1.5.6a8 8 0 0 1 1.6-.9l.3-1.6h2.4l.3 1.6a8 8 0 0 1 1.6.9l1.5-.6 1.2 2.1-1.2.9a7 7 0 0 1 0 1.8Z"/></svg>
        </button>
        <div aria-hidden={!settingsOpen} inert={!settingsOpen} className={`min-w-0 flex-1 overflow-hidden transition-[max-width,opacity,transform] duration-300 ease-out ${settingsOpen ? "max-w-[calc(100vw-4.5rem)] translate-x-0 opacity-100" : "max-w-0 -translate-x-2 opacity-0 pointer-events-none"}`}>
          <div className="flex min-h-11 items-center gap-2 rounded-2xl border border-stone-200 bg-white/95 px-2 py-1.5 shadow-lg backdrop-blur">
            <LanguageSelector compact autoTranslate />
            <button type="button" onClick={toggleTheme} className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-base font-bold shadow-sm ${theme === "dark" ? "border-slate-500 bg-slate-800 text-amber-300" : "border-stone-300 bg-stone-100 text-slate-800"}`} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Light mode" : "Dark mode"}><span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span></button>
            <button type="button" onClick={() => { setSettingsOpen(false); setDrawerOpen(true); }} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-stone-200 text-lg text-stone-700" aria-label={`Open ${shellMenuLabel}`} title={shellMenuLabel}><span aria-hidden="true">☰</span></button>
          </div>
        </div>
      </div> : <div className="flex h-7 shrink-0 items-center justify-center bg-slate-900"><span className="h-1.5 w-14 rounded-full bg-slate-500" /></div>}

      <div className={preview ? "cafe-preview-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain" : ""}>
        {isHospitality ? <div className="flex items-center justify-between gap-2 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.12em] sm:px-6" style={{ backgroundColor: effectivePrimary, color: primaryInk }}><span>{brandName}</span><span className="flex items-center gap-2"><span>{cafe.isOpen ? "Available" : "By inquiry"}</span>{cafe.hours ? <span className="max-w-36 truncate font-medium normal-case tracking-normal opacity-85">{cafe.hours}</span> : null}</span></div> : null}
        <section aria-label={shellHeroLabel} className={`relative z-0 w-full overflow-visible ${preview ? "h-40 sm:h-56" : publicHeroTall ? "h-48 sm:h-64" : "h-40 sm:h-56"}`}>
          <div className="absolute inset-0 overflow-hidden rounded-b-2xl bg-stone-200">
            {cafe.heroImageUrl ? <img src={cafe.heroImageUrl} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full bg-gradient-to-br from-stone-200 via-stone-100 to-emerald-50" />}
          </div>
        </section>

        <main className="mx-auto w-full max-w-3xl px-4 pb-6 sm:px-6">
          <div className="relative z-10 -mt-11 flex justify-center">
            {logoUrl ? <img src={logoUrl} alt={`${brandName} logo`} className={`h-[5.5rem] w-[5.5rem] border-2 bg-white object-contain p-1 shadow-md ${isHospitality ? "rounded-full" : "rounded-2xl"}`} style={{ borderColor: visibleSurface }} /> : <span className={`grid h-[5.5rem] w-[5.5rem] place-items-center border-2 text-3xl font-bold shadow-md ${isHospitality ? "rounded-full" : "rounded-2xl"}`} style={{ backgroundColor: effectivePrimary, color: primaryInk, borderColor: visibleSurface }}>{brandName.slice(0, 1) || "R"}</span>}
          </div>
          {displayedMainPageSocialLinks.length ? <div role="group" aria-label={shellSocialLabel} className="mx-auto mt-3 flex max-w-full items-center justify-center gap-2 overflow-x-auto px-1">
            {displayedMainPageSocialLinks.map(({ preset, label, url }) => <a key={preset} href={url} target="_blank" rel="noreferrer" aria-label={label} title={label} className="grid h-9 w-9 shrink-0 place-items-center rounded-full shadow-sm transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ backgroundColor: effectiveAccent, color: accentInk, outlineColor: effectivePrimary }}><VCardIcon name={preset} size={18} /></a>)}
          </div> : null}
          <div className="pt-3 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: surfaceInk }}>{cafe.cuisineTags.slice(0, 3).join(" · ") || brandName}</p>
            <h1 className="mt-1 break-words text-2xl font-semibold tracking-tight sm:text-3xl" style={{ color: surfaceInk }}>{title || shellBrandFallback}</h1>
            {cafe.tagline || description ? <p className="mx-auto mt-2 max-w-xl text-sm leading-5" style={{ color: surfaceInk }}>{cafe.tagline || description}</p> : null}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[10px] font-semibold">
              {showSalonAvailability ? <><span className={`rounded-full px-3 py-1 ${isHospitality ? "" : cafe.isOpen ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}`} style={isHospitality ? { backgroundColor: `${effectiveAccent}22`, color: effectivePrimary } : undefined}>{cafe.isOpen ? "OPEN NOW" : "CLOSED"}</span>{cafe.hours ? <span className="rounded-full border border-stone-200 bg-white px-3 py-1" style={{ backgroundColor: whiteCardSurface, color: whiteCardInk }}>{cafe.hours}</span> : null}</> : null}
            </div>
          </div>

          {isHospitality ? <div className="mt-5 grid grid-cols-2 gap-2.5"><a href="#cafe-menu" className="grid min-h-11 place-items-center rounded-xl px-3 py-2.5 text-xs font-bold shadow-sm" style={{ backgroundColor: effectiveAccent, color: accentInk }}>{shellCtaLabel}</a>{emailHref ? <a href={emailHref} className="grid min-h-11 place-items-center rounded-xl border px-3 py-2.5 text-xs font-bold" style={{ borderColor: effectiveAccent, color: effectivePrimary }}>Contact</a> : callHref ? <a href={callHref} className="grid min-h-11 place-items-center rounded-xl border px-3 py-2.5 text-xs font-bold" style={{ borderColor: effectiveAccent, color: effectivePrimary }}>Call</a> : <a href="#cafe-menu" className="grid min-h-11 place-items-center rounded-xl border px-3 py-2.5 text-xs font-bold" style={{ borderColor: effectiveAccent, color: effectivePrimary }}>Explore</a>}</div> : <div className="mt-5 grid grid-cols-1 gap-2.5"><a href="#cafe-menu" className="grid min-h-11 place-items-center rounded-xl px-3 py-2.5 text-xs font-bold shadow-sm" style={{ backgroundColor: effectiveAccent, color: accentInk }}>{shellCtaLabel}</a></div>}
          {cafe.styleTags.length ? <div className="mt-4 flex flex-wrap justify-center gap-1.5">{cafe.styleTags.map((tag) => <span key={tag} className="rounded-full px-2.5 py-1 text-[9px] font-medium" style={{ backgroundColor: visibleSurface, color: surfaceInk }}>{tag}</span>)}</div> : null}
          {cafe.vibeTags.length ? <div className="mt-4 flex flex-wrap justify-center gap-1.5">{cafe.vibeTags.map((tag) => <span key={tag} className="rounded-full border px-2.5 py-1 text-[9px] font-semibold" style={{ borderColor: effectiveAccent, color: effectivePrimary }}>{tag}</span>)}</div> : null}
          {cafe.wifiEnabled ? <section className="relative mx-auto mt-4 max-w-xl rounded-2xl border p-3 text-left shadow-sm" style={{ backgroundColor: whiteCardSurface, borderColor: effectiveAccent, color: whiteCardInk }}><div className="pointer-events-none absolute inset-0 grid place-items-center opacity-[0.12]" aria-hidden="true"><svg viewBox="0 0 48 48" className="h-20 w-20 fill-none stroke-current" strokeWidth="2"><path strokeLinecap="round" d="M8 24a16 16 0 0 1 32 0M14 24a10 10 0 0 1 20 0M20 24a4 4 0 0 1 8 0"/><circle cx="24" cy="31" r="2.5" fill="currentColor" stroke="none"/></svg></div><div className="relative flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: effectivePrimary }}>Customer Wi-Fi</p><p className="mt-1 break-words text-sm font-semibold">{cafe.wifiSsid || "Cafe guest network"}</p><p className="mt-0.5 text-[10px] opacity-70">{wifiVisible ? cafe.wifiPassword || "No password" : "••••••••"}</p></div><div className="flex shrink-0 flex-wrap gap-2"><button type="button" onClick={() => setWifiVisible((value) => !value)} className="rounded-xl border px-3 py-2 text-[10px] font-bold">{wifiVisible ? "Mask" : "Show"}</button><button type="button" onClick={() => { void navigator.clipboard?.writeText(cafe.wifiPassword || ""); }} className="rounded-xl px-3 py-2 text-[10px] font-bold" style={{ backgroundColor: effectivePrimary, color: primaryInk }}>Copy</button></div></div></section> : null}
          {/* Non-food sectors (shellLabels present): the main CTA above already goes straight to
              services/booking, so keep at most one compact secondary action (call) instead of the
              redundant order/pickup/call chip row. Food sectors keep the full row unchanged. */}
          {shellLabels ? (
            cafe.callBaristaEnabled && !isHospitality && (!isBeauty || isBeautySalonControls) ? <div className="mt-3 flex justify-center"><button type="button" onClick={openReservation} className="min-h-9 rounded-full border px-4 py-1.5 text-[11px] font-bold" style={{ backgroundColor: whiteCardSurface, color: whiteCardInk }}>{shellCallLabel}</button></div> : null
          ) : (
            <div className="mt-4 grid gap-2 sm:grid-cols-3">{cafe.tableOrderingEnabled ? <a href="#cafe-menu" className="grid min-h-11 place-items-center rounded-xl px-3 py-2.5 text-xs font-bold shadow-sm" style={{ backgroundColor: effectiveAccent, color: accentInk }}>{shellOrderLabel}</a> : null}{cafe.pickupEnabled || cafe.takeawayEnabled ? <a href="#cafe-menu" className="grid min-h-11 place-items-center rounded-xl border px-3 py-2.5 text-xs font-bold" style={{ backgroundColor: whiteCardSurface, color: whiteCardInk }}>{shellPickupLabel}</a> : null}{cafe.callBaristaEnabled ? <button type="button" onClick={openReservation} className="min-h-11 rounded-xl border px-3 py-2.5 text-xs font-bold" style={{ backgroundColor: whiteCardSurface, color: whiteCardInk }}>{shellCallLabel}</button> : null}</div>
          )}
          {cafe.baristaStatusEnabled && (!isBeauty || isBeautySalonControls) ? <section className="mx-auto mt-4 max-w-xl rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-left"><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-800">{shellStatusLabel}</p><p className="mt-1 text-sm font-semibold text-emerald-950">{cafe.baristaStatus || (shellLabels ? "Available now" : "Preparing orders")}</p>{cafe.baristaNote ? <p className="mt-1 text-[11px] leading-4 text-emerald-900">{cafe.baristaNote}</p> : null}</section> : null}
          {cafe.communityCards.length ? <section className="mt-5"><p className="mb-2 text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: surfaceInk }}>{shellCommunityLabel}</p><div className="grid gap-2 sm:grid-cols-2">{cafe.communityCards.map((card, index) => <article key={`${card.title}-${index}`} className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm"><h3 className="text-sm font-semibold text-stone-900">{card.title || shellEventFallback}</h3>{card.text ? <p className="mt-1 text-[11px] leading-5 text-stone-600">{card.text}</p> : null}{card.link ? <a href={card.link} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-[10px] font-bold text-emerald-800 underline">View details</a> : null}</article>)}</div></section> : null}

          <section id="cafe-menu" className="mt-8 scroll-mt-[5rem]">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: surfaceInk }}>{shellMenuEyebrow}</p><h2 className="mt-1 text-xl font-semibold tracking-tight" style={{ color: surfaceInk }}>{shellMenuTitle}</h2></div>{!isHospitality ? <div className={`flex items-center gap-1.5 ${isServices ? "ms-auto" : ""}`}>{!isServices ? <span className="text-[9px] font-semibold uppercase tracking-wide" style={{ color: surfaceInk }}>{shellModeLabel}</span> : null}<div className="flex rounded-lg border border-stone-200 bg-white p-0.5" role="group" aria-label={isServices ? "Service layout" : "Menu layout"}><button type="button" onClick={() => setLayout("grid")} className={`rounded-md px-2 py-1 text-[9px] font-bold ${layout === "grid" ? "bg-stone-800 text-white" : "text-stone-600"}`}>Card</button><button type="button" onClick={() => setLayout("list")} className={`rounded-md px-2 py-1 text-[9px] font-bold ${layout === "list" ? "bg-stone-800 text-white" : "text-stone-600"}`}>List</button></div></div> : null}</div>
            {isRetail ? <>{categoryStrip}<RetailProductGrid items={items} preview={preview} currencyPrice={currencyPrice} effectiveAccent={effectiveAccent} effectivePrimary={effectivePrimary} primaryInk={primaryInk} surface={visibleSurface} cardSurface={whiteCardSurface} surfaceInk={surfaceInk} cardInk={whiteCardInk} theme={theme} layout={layout} shareUrl={shareUrl} pageTitle={title} activeCategory={active} categories={categorySlides} activeCategoryIndex={activeCategoryIndex} categorySlideWidth={categorySlideWidth} categoryDragOffset={categoryDragOffset} categoryDragging={categoryDragging} suppressSlideClick={suppressSlideClick} onSwipeStart={startCategorySwipe} onSwipeMove={moveCategorySwipe} onSwipeFinish={finishCategorySwipe} onSwipeCancel={cancelCategorySwipe} onAdd={(item, quantity) => changeQuantity(item.name, quantity)} /></> : isBeauty ? <>
              <div className="mb-3 space-y-2 rounded-2xl border border-rose-100 bg-rose-50 p-3"><label className="block text-[10px] font-bold uppercase tracking-wide text-rose-900">Search services<input type="search" value={beautySearchQuery} onChange={(event) => setBeautySearchQuery(event.target.value)} placeholder="Search services…" className="mt-1.5 w-full rounded-xl border border-rose-200 bg-white px-3 py-2.5 text-xs font-normal normal-case tracking-normal text-stone-800 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100" /></label></div>
              {categoryStrip}
              <div className="mt-2 overflow-hidden [touch-action:pan-y]" role="tabpanel" aria-label={`${active || "Beauty"} services`} onPointerDown={startCategorySwipe} onPointerMove={moveCategorySwipe} onPointerUp={finishCategorySwipe} onPointerCancel={cancelCategorySwipe} onClickCapture={(event) => { if (suppressSlideClick.current) { event.preventDefault(); event.stopPropagation(); suppressSlideClick.current = false; } }}>
                <div className="flex" style={{ width: `${categorySlides.length * 100}%`, transform: `translate3d(calc(-${activeCategoryIndex * categorySlideWidth}% + ${categoryDragOffset}px), 0, 0)`, transition: categoryDragging ? "none" : "transform 380ms cubic-bezier(0.22, 0.61, 0.36, 1)" }}>
                  {categorySlides.map((category, categoryIndex) => {
                    const isActiveSlide = categoryIndex === activeCategoryIndex;
                    return <div key={category || "empty-beauty-menu"} aria-hidden={!isActiveSlide} inert={!isActiveSlide} className="shrink-0" style={{ width: `${categorySlideWidth}%` }}>
                      <BeautyServiceGrid items={items} currencyPrice={currencyPrice} effectiveAccent={effectiveAccent} effectivePrimary={effectivePrimary} actionLabel={shellLabels?.beautyActionLabel ?? "Book Appointment"} layout={layout} activeCategory={category} searchQuery={beautySearchQuery} />
                    </div>;
                  })}
                </div>
              </div>
            </> : isHospitality ? <HospitalityRoomGrid items={items} currencyPrice={currencyPrice} effectiveAccent={effectiveAccent} effectivePrimary={effectivePrimary} primaryInk={primaryInk} cafe={cafe} title={title} preview={preview} categories={categories} activeCategory={active} onSelectCategory={(category) => { setActiveCategory(category); scrollMenuToTop(); }} surface={visibleSurface} cardSurface={whiteCardSurface} surfaceInk={surfaceInk} cardInk={whiteCardInk} contactHref={emailHref || callHref} emailHref={emailHref} shareUrl={shareUrl} /> : isServices ? <ServicesCustomGrid items={items} currencyPrice={currencyPrice} effectiveAccent={effectiveAccent} effectivePrimary={effectivePrimary} cardSurface={whiteCardSurface} cardInk={whiteCardInk} group={shellLabels?.serviceGroup ?? "services"} sectorId={shellLabels?.serviceSectorId ?? "auto-service-garage"} layout={layout} /> : <>
            {(cafe.moodFilters?.length || cafe.moodFilter) ? <div className="mb-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] font-semibold text-amber-950"><span className="mr-1">{shellFilterLabel}</span>{[...(cafe.moodFilters ?? []), ...(cafe.moodFilter && !(cafe.moodFilters ?? []).includes(cafe.moodFilter) ? [cafe.moodFilter] : [])].map((filter) => <button type="button" key={filter} aria-pressed={activeMoodFilter === filter} onClick={() => setActiveMoodFilter((current) => current === filter ? "" : filter)} className={`rounded-full border px-2 py-1 text-[9px] ${activeMoodFilter === filter ? "border-amber-800 bg-amber-800 text-white" : "border-amber-300 bg-white text-amber-900"}`}>{filter}</button>)}</div> : null}
            {categoryStrip}
            <div className="mt-2 overflow-hidden [touch-action:pan-y]" role="tabpanel" aria-label={`${active || "Menu"} dishes`} onPointerDown={startCategorySwipe} onPointerMove={moveCategorySwipe} onPointerUp={finishCategorySwipe} onPointerCancel={cancelCategorySwipe} onClickCapture={(event) => { if (suppressSlideClick.current) { event.preventDefault(); event.stopPropagation(); suppressSlideClick.current = false; } }}>
              <div className="flex" style={{ width: `${categorySlides.length * 100}%`, transform: `translate3d(calc(-${activeCategoryIndex * categorySlideWidth}% + ${categoryDragOffset}px), 0, 0)`, transition: categoryDragging ? "none" : "transform 380ms cubic-bezier(0.22, 0.61, 0.36, 1)" }}>
                {categorySlides.map((category, categoryIndex) => {
                  const slideItems = category ? items.map((item, sourceIndex) => ({ item, sourceIndex, likeKey: dishLikeKey(item) })).filter(({ item }) => item.category.trim() === category && (!activeMoodFilter || item.moodTags?.includes(activeMoodFilter))).sort((left, right) => (likeCounts[right.likeKey] ?? 0) - (likeCounts[left.likeKey] ?? 0) || Number(Boolean(likedItems[right.likeKey])) - Number(Boolean(likedItems[left.likeKey])) || left.sourceIndex - right.sourceIndex) : [];
                  const isActiveSlide = categoryIndex === activeCategoryIndex;
                  return <div key={category || "empty-menu"} aria-hidden={!isActiveSlide} inert={!isActiveSlide} className="shrink-0" style={{ width: `${categorySlideWidth}%` }}>
                    <div className={layout === "grid" ? `grid grid-cols-1 gap-2.5 ${preview ? "" : "md:grid-cols-2 lg:grid-cols-3"}` : "space-y-2.5"}>
                      {slideItems.map(({ item, likeKey }) => <article key={likeKey} className={`${layout === "grid" ? "" : "flex items-stretch"} overflow-hidden rounded-2xl border border-stone-200 bg-white`}>
                        <DishPhotoGallery name={item.name} urls={dishPhotos(item)} compact={layout === "list"} showControls={layout === "grid"} itemLabel={shellLabels ? "Item" : "Dish"} />
                        <div className={`flex min-w-0 flex-1 items-start justify-between gap-3 ${layout === "list" ? "p-2.5" : "p-3.5"}`}>
                          <div className="min-w-0"><h3 className="break-words text-sm font-semibold text-stone-900">{item.name || shellItemName}</h3>{item.description ? <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-stone-500">{item.description}</p> : null}
                            <button type="button" aria-pressed={Boolean(likedItems[likeKey])} aria-label={`${likedItems[likeKey] ? "Unlike" : "Like"} ${item.name || "dish"}; ${likeCounts[likeKey] ?? 0} likes`} title="Your like is saved to this menu" disabled={!likesLoaded || likeCounts[likeKey] === undefined} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); toggleLike(likeKey); }} className={`mt-2 inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-semibold transition ${likedItems[likeKey] ? "border-rose-200 bg-rose-50 text-rose-700" : "border-stone-200 bg-white text-stone-600 hover:border-rose-200 hover:text-rose-700"}`}><span aria-hidden="true">{likedItems[likeKey] ? "♥" : "♡"}</span><span>{likeCounts[likeKey] ?? 0}</span></button>
                            {item.dietaryTags?.length ? <div className="mt-2 flex flex-wrap gap-1">{item.dietaryTags.map((tag) => <span key={tag} className="rounded-full bg-[#eff3ec] px-2 py-0.5 text-[8px] font-semibold text-[#52664a]">{tag}</span>)}</div> : null}
                            {item.originTags?.length || item.moodTags?.length ? <div className="mt-2 flex max-w-full flex-nowrap gap-1 overflow-hidden whitespace-nowrap">{[...(item.originTags ?? []), ...(item.moodTags ?? [])].slice(0, 5).map((tag) => <span key={tag} className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[8px] font-semibold text-amber-900">{tag}</span>)}</div> : null}
                            {layout === "grid" && item.modifiers?.length ? <div className="mt-2 flex max-w-full flex-wrap gap-1">{item.modifiers.flatMap((modifier) => modifier.options.slice(0, 4).map((option) => { const modifierKey = `${item.name}-${modifier.group}`; const selected = selectedModifiers[modifierKey] === option; return <button type="button" key={`${modifier.group}-${option}`} aria-pressed={selected} onClick={() => setSelectedModifiers((current) => ({ ...current, [modifierKey]: selected ? "" : option }))} className={`max-w-full break-words rounded-full border px-2 py-0.5 text-[8px] font-semibold transition ${selected ? "bg-stone-800 text-white" : "bg-white"}`} style={{ borderColor: `${effectiveAccent}88`, color: selected ? "#FFFFFF" : effectivePrimary }}>{option}</button>; }))}</div> : null}
                            {item.isAvailable === false ? <p className="mt-2 text-[9px] font-semibold text-stone-400">Currently unavailable</p> : null}
                          </div>
                          <div className="shrink-0 text-end"><span className="whitespace-nowrap text-xs font-bold text-stone-900">{currencyPrice(item)}</span>{cafe.tableOrderingEnabled && item.isAvailable !== false ? <button type="button" onClick={() => changeQuantity(item.name, 1)} className="mt-2 block rounded-lg border border-stone-300 px-2 py-1 text-[9px] font-bold text-stone-700 hover:bg-stone-50">{shellAddLabel}</button> : null}</div>
                        </div>
                      </article>)}
                      {!slideItems.length ? <div className="rounded-xl border border-dashed border-stone-300 p-5 text-center text-xs text-stone-400">{category ? shellItemEmpty : shellCategoriesEmpty}</div> : null}
                    </div>
                  </div>;
                })}
              </div>
            </div>
            </>}
          </section>

          {promoSlides.length && promoSlides[activePromoIndex % promoSlides.length] ? (() => {
            const promo = promoSlides[activePromoIndex % promoSlides.length];
            return <section aria-label={shellPromoLabel} className="mt-6">
              <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: surfaceInk }}>Offers & updates</p>
              <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                <div className="flex min-h-28 items-stretch">
                  {promo.imageUrl ? <img src={promo.imageUrl} alt="" className="w-1/3 max-w-36 object-cover" /> : null}
                  <div className="flex min-w-0 flex-1 flex-col justify-center p-4">
                    {promo.title ? <h3 className="text-sm font-semibold text-stone-900">{promo.title}</h3> : null}
                    {promo.text ? <p className="mt-1 text-xs leading-5 text-stone-600">{promo.text}</p> : null}
                    {promo.link ? <a href={promo.link} target="_blank" rel="noreferrer" className="mt-2 inline-flex w-fit text-[10px] font-bold text-emerald-800 underline">Learn more</a> : null}
                  </div>
                </div>
                {promoSlides.length > 1 ? <div className="flex items-center justify-between border-t border-stone-100 px-3 py-2">
                  <button type="button" aria-label="Previous promotion" onClick={() => setActivePromoIndex((current) => (current - 1 + promoSlides.length) % promoSlides.length)} className="grid h-8 w-8 place-items-center rounded-full border border-stone-200 text-sm text-stone-700">‹</button>
                  <span className="text-[9px] font-semibold text-stone-500" aria-live="polite">{activePromoIndex % promoSlides.length + 1} / {promoSlides.length}</span>
                  <button type="button" aria-label="Next promotion" onClick={() => setActivePromoIndex((current) => (current + 1) % promoSlides.length)} className="grid h-8 w-8 place-items-center rounded-full border border-stone-200 text-sm text-stone-700">›</button>
                </div> : null}
              </div>
            </section>;
          })() : null}

        </main>
      </div>

      {!isHospitality && cafe.tableOrderingEnabled ? <div className={`${preview ? "shrink-0" : "sticky bottom-0 z-20"} border-t border-stone-200 bg-white/95 p-3 shadow-[0_-8px_24px_rgba(28,25,23,0.08)] backdrop-blur`}>
        <div className="mx-auto flex max-w-3xl items-center gap-2"><button type="button" onClick={() => setOrderSheetOpen(true)} className="flex min-h-11 flex-1 items-center justify-between rounded-xl px-4 text-xs font-bold" style={{ backgroundColor: effectiveAccent, color: accentInk }}><span>{shellOrderSheetTitle}</span><span>{Object.values(quantities).reduce((sum, value) => sum + value, 0)} items</span></button></div>
      </div> : null}
      {preview ? <div className="flex h-6 shrink-0 items-center justify-center bg-slate-900"><span className="h-1 w-14 rounded-full bg-slate-500" /></div> : null}

      {drawerOpen ? <div className="fixed inset-0 z-[90] bg-slate-950/40" role="presentation" onClick={() => setDrawerOpen(false)}>
        <aside role="dialog" aria-modal="true" aria-label={`${brandName} ${shellDrawerLabel}`} onClick={(event) => event.stopPropagation()} className="flex h-dvh w-[min(65vw,380px)] max-w-[65vw] flex-col overflow-hidden bg-white p-3 shadow-2xl sm:w-[min(55vw,380px)] sm:max-w-[380px] sm:p-5">
          <div className="flex shrink-0 items-start justify-between gap-2 border-b border-stone-100 pb-3"><div className="flex min-w-0 items-center gap-2">{logoUrl ? <img src={logoUrl} alt="" className="h-16 w-16 shrink-0 rounded-2xl border border-stone-200 bg-white object-contain p-1" /> : <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-stone-800 text-2xl font-bold text-white">{brandName.slice(0, 1) || "R"}</span>}<div className="min-w-0"><p className="break-words text-sm font-semibold text-stone-900">{brandName}</p><p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500">{shellDrawerLabel}</p></div></div><button type="button" onClick={() => setDrawerOpen(false)} aria-label={shellCloseLabel.replace("order sheet", shellDrawerLabel.toLowerCase())} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-stone-200 text-xl text-stone-600">×</button></div>
          <nav className="mt-3 min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain" aria-label={shellNavLabel}><p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">{shellCategoriesLabel}</p>{categories.map((category) => <button key={category} type="button" onClick={() => goToMenuCategory(category)} className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-stone-700 hover:bg-stone-50">{category}</button>)}<button type="button" onClick={() => { setDrawerOpen(false); scrollMenuToTop(); }} className="mt-3 w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-stone-800 hover:bg-stone-50">Browse {shellMenuTitle.toLowerCase()}</button><button type="button" onClick={() => { setDrawerOpen(false); setContactExpanded(false); setContactOpen(true); }} className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-stone-700 hover:bg-stone-50">Contact</button>{visibleSocialLinks.length ? <><p className="px-2 pb-1 pt-4 text-[10px] font-bold uppercase tracking-wider text-stone-400">Connect</p>{visibleSocialLinks.map((link, index) => <a key={`${link.platform}-${link.url}-${index}`} href={link.url.trim()} target="_blank" rel="noreferrer" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"><VCardIcon name={socialIconForPlatform(link.platform)} size={16} /><span className="min-w-0 truncate">{link.label.trim() || link.platform.trim() || "Link"}</span></a>)}</> : null}</nav>
          <footer className="shrink-0 border-t border-stone-100 bg-white pt-3">
            {cafe.address || cafe.contactEmail || phone ? <div className="mb-2 space-y-1 text-[10px] leading-4 text-stone-600">{cafe.address ? <p className="break-words">{cafe.address}</p> : null}{phone ? <a className="block break-words font-semibold" href={callHref}>{phone}</a> : null}{cafe.contactEmail ? <a className="block break-all" href={emailHref}>{cafe.contactEmail}</a> : null}</div> : null}
            <div className="flex flex-col items-center gap-1"><FaidatechLogo className="h-7 w-auto" fallbackClassName="text-xs font-extrabold tracking-tight text-faida-navy" /><p className="text-center text-[9px] leading-4 text-stone-500">Phone support: <a className="font-semibold underline" href={supportPhoneHref}>{supportPhone}</a></p><a href="https://faidatech-qr-system.vercel.app/" target="_blank" rel="noreferrer" className="text-[10px] font-bold text-emerald-800 underline">Create your own QR</a></div>
          </footer>
        </aside>
      </div> : null}

      {contactOpen ? <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/45 p-0 sm:items-center sm:p-4" role="presentation" onClick={() => setContactOpen(false)}>
        <section role="dialog" aria-modal="true" aria-labelledby="cafe-contact-title" onClick={(event) => event.stopPropagation()} className={`flex w-full max-w-lg flex-col overflow-hidden shadow-2xl transition-[height,max-height,border-radius] duration-300 ease-out ${contactExpanded ? "h-[100dvh] max-h-[100dvh] rounded-t-none" : "h-[50dvh] max-h-[50dvh] rounded-t-[28px]"} sm:h-auto sm:max-h-[88dvh] sm:rounded-[28px]`} style={{ backgroundColor: visibleSurface, color: surfaceInk }}>
          <div role="button" tabIndex={0} aria-label="Drag up to expand contact details" onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setContactExpanded((expanded) => !expanded); } }} onPointerDown={startContactSheetDrag} onPointerUp={finishContactSheetDrag} onPointerCancel={cancelContactSheetDrag} className="mx-auto mt-2 grid h-6 w-16 shrink-0 cursor-grab touch-none place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 sm:hidden"><span className="h-1 w-12 rounded-full bg-stone-300" /></div>
          <div className="flex shrink-0 items-start justify-between gap-3 px-5 pb-3 pt-2 sm:pt-5"><div><p className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: surfaceInk }}>{brandName}</p><h2 id="cafe-contact-title" className="mt-1 text-xl font-semibold" style={{ color: surfaceInk }}>{shellContactTitle}</h2></div><div className="flex shrink-0 items-center gap-2"><button type="button" onClick={() => setContactExpanded((expanded) => !expanded)} aria-expanded={contactExpanded} aria-label={contactExpanded ? "Collapse contact details" : "Expand contact details"} title={contactExpanded ? "Collapse" : "Expand"} className="grid h-9 w-9 place-items-center rounded-full border border-stone-200 bg-white text-lg sm:hidden" style={{ backgroundColor: whiteCardSurface, color: whiteCardInk }}>{contactExpanded ? "↓" : "↑"}</button><button type="button" onClick={() => setContactOpen(false)} aria-label="Close contact details" className="grid h-9 w-9 place-items-center rounded-full border border-stone-200 bg-white text-lg" style={{ backgroundColor: whiteCardSurface, color: whiteCardInk }}>×</button></div></div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
            <div className="space-y-2.5">
              {cafe.hours ? <div className="rounded-xl border border-stone-200 bg-white p-3"><span className="block text-[9px] font-bold uppercase tracking-wide text-stone-400">Hours</span><span className="mt-1 block text-sm text-stone-800">{cafe.hours}</span></div> : null}
              {phone ? <a href={callHref} className="block rounded-xl border border-stone-200 bg-white p-3"><span className="block text-[9px] font-bold uppercase tracking-wide text-stone-400">Phone</span><span className="mt-1 block text-sm font-semibold text-stone-800">{phone}</span></a> : null}
              {cafe.contactEmail ? <a href={emailHref} className="block rounded-xl border border-stone-200 bg-white p-3"><span className="block text-[9px] font-bold uppercase tracking-wide text-stone-400">Email</span><span className="mt-1 block break-all text-sm font-semibold text-stone-800">{cafe.contactEmail}</span></a> : null}
              {cafe.address ? <div className="rounded-xl border border-stone-200 bg-white p-3"><span className="block text-[9px] font-bold uppercase tracking-wide text-stone-400">Address</span><span className="mt-1 block text-sm text-stone-800">{cafe.address}</span>{mapHref ? <a href={mapHref} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-xs font-bold text-emerald-800 underline">Open directions</a> : null}</div> : null}
              {visibleSocialLinks.length ? <div className="rounded-xl border border-stone-200 bg-white p-3"><p className="text-[9px] font-bold uppercase tracking-wide text-stone-400">Social media & links</p><div className="mt-2 flex flex-wrap gap-2.5">{visibleSocialLinks.map((link, index) => <a key={`${link.platform}-${link.url}-${index}`} href={link.url.trim()} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700"><VCardIcon name={socialIconForPlatform(link.platform)} size={19} /><span>{link.label.trim() || link.platform.trim() || "Link"}</span></a>)}</div></div> : null}
              {!phone && !cafe.contactEmail && !cafe.address && !visibleSocialLinks.length && !cafe.hours ? <p className="rounded-xl border border-dashed border-stone-300 p-4 text-center text-sm text-stone-500">Contact details have not been added yet.</p> : null}
            </div>
          </div>
        </section>
      </div> : null}

      {orderSheetOpen ? <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/45 sm:items-center sm:p-4" role="presentation" onClick={() => setOrderSheetOpen(false)}>
        <section role="dialog" aria-modal="true" aria-labelledby="cafe-order-title" onClick={(event) => event.stopPropagation()} className="max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] p-5 shadow-2xl sm:rounded-[28px]" style={{ backgroundColor: visibleSurface, color: surfaceInk }}>
          <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-stone-300 sm:hidden" />
          <div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: surfaceInk }}>{brandName}</p><h2 id="cafe-order-title" className="mt-1 text-xl font-semibold" style={{ color: surfaceInk }}>{shellOrderSheetTitle}</h2></div><button type="button" onClick={() => setOrderSheetOpen(false)} aria-label={shellCloseLabel} className="grid h-9 w-9 place-items-center rounded-full border border-stone-200 bg-white text-lg">×</button></div>
          {Object.keys(tasteMemory).length ? <button type="button" onClick={() => setQuantities(tasteMemory)} className="mt-4 w-full rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-left text-[10px] font-bold text-amber-950">{shellAgainLabel}</button> : null}
          {!isInquiry ? <label className="mt-4 block text-xs font-semibold" style={{ color: surfaceInk }}>{shellTableLabel}<input type="number" min={cafe.tableNumberFrom || 1} max={cafe.tableNumberTo || undefined} defaultValue={cafe.tableNumberFrom || 1} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-900" /></label> : null}
          {cafe.sharedTableEnabled ? <label className="mt-3 flex items-start gap-2 rounded-xl border border-stone-200 bg-white p-3 text-[10px] font-semibold text-stone-700"><input type="checkbox" checked={sharedOrder} onChange={(event) => setSharedOrder(event.target.checked)} className="mt-0.5 accent-stone-800" /><span>{shellSharedLabel}<span className="mt-0.5 block font-normal text-stone-500">{shellSharedNote}</span></span></label> : null}
          <div className="mt-4 space-y-2">{cartItems.length ? cartItems.map((item) => <div key={item.name} className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-3"><div className="min-w-0"><p className="truncate text-xs font-semibold text-stone-800">{item.name}</p><p className="mt-0.5 text-[10px] text-stone-500">{currencyPrice(item)}</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => changeQuantity(item.name, -1)} className="grid h-7 w-7 place-items-center rounded-full border">−</button><span className="min-w-4 text-center text-xs font-bold">{quantities[item.name]}</span><button type="button" onClick={() => changeQuantity(item.name, 1)} className="grid h-7 w-7 place-items-center rounded-full border">+</button></div></div>) : <p className="rounded-xl border border-dashed border-stone-300 p-4 text-center text-xs text-stone-500">Choose a dish and add it to your table order.</p>}</div>
          <fieldset className="mt-4 rounded-xl bg-white p-3"><legend className="text-[10px] font-bold uppercase tracking-wide text-stone-500">{shellPaymentLabel}</legend><div className="mt-2 space-y-1.5">{enabledPaymentMethods.map((method) => <label key={method.id} className="flex cursor-pointer items-start gap-2 rounded-lg border border-stone-100 p-2 text-[10px] text-stone-700"><input type="radio" name="cafe-payment-method" checked={(selectedPaymentMethod?.id ?? "") === method.id} onChange={() => setSelectedPaymentMethodId(method.id)} className="mt-0.5 accent-stone-800" /><span><span className="font-semibold">{method.name}</span>{method.note ? <span className="mt-0.5 block text-stone-500">{method.note}</span> : method.link ? <span className="mt-0.5 block text-stone-500">Online checkout available</span> : null}</span></label>)}{!enabledPaymentMethods.length ? <span className="text-[10px] text-stone-400">Ask your concierge about payment.</span> : null}</div></fieldset>
          
          {isInquiry && shellLabels?.inquiryNote ? <p className="mt-3 text-[11px] leading-5 text-stone-500">{shellLabels.inquiryNote}</p> : null}<button type="button" onClick={continueOrder} disabled={!cartItems.length} className="mt-4 min-h-11 w-full rounded-xl px-4 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50" style={{ backgroundColor: effectiveAccent, color: accentInk }}>{isInquiry ? (shellLabels?.inquiryConfirmLabel ?? shellConfirmLabel) : selectedPaymentMethod?.link ? shellPayLabel : shellConfirmLabel}</button>
        </section>
      </div> : null}
    </div>
  </>;
}
