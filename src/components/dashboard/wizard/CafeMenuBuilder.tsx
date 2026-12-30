"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { normalizeVCardSocialUrl, type VCardSocialPreset, type WizardForm } from "@/components/dashboard/wizard/model";
import { cafeBrandPresetById, cafeBrandPresets, cafeCategorySuggestions, cafePaymentPresets, cafeSocialLabels, cafeSocialPresets, type CafeMarket, type CafeMode, type CafePaymentMethod, type CafeSocialPreset } from "@/components/dashboard/wizard/cafe";
import { remainingSectorConfigs, sectorShellLabels, type RemainingSectorId } from "@/components/dashboard/wizard/sectors";
import { createUploadProgress, uploadProfileFile, type UploadProgressState } from "@/lib/profile/upload";
import UploadProgressFeedback from "@/components/dashboard/wizard/UploadProgressFeedback";
import LiveQrPreview from "@/components/dashboard/wizard/LiveQrPreview";
import VCardIcon from "@/components/qr/VCardIcon";
import { colorContrastRatio, getReadableTextColor, isScanSafeQrForeground } from "@/lib/qr/brand-presentation";

export type SectorBuilderCopy = {
  identityTitle: string; nameLabel: string; namePlaceholder: string; taglinePlaceholder: string;
  brandTitle: string; brandNote: string; vibeLabel: string; heroPlaceholder: string;
  serviceModeTitle: string; serviceModes: readonly { id: string; title: string; note: string }[];
  categoriesTitle: string; categoriesNote: string; itemEyebrow: string; itemNameLabel: string; itemNamePlaceholder: string;
  itemDescriptionPlaceholder: string; itemTagsLabel: string; itemOptionsLabel: string; itemOptions: readonly string[];
  itemTagGroups: readonly { label: string; options: readonly string[] }[];
  serviceTitle: string; serviceNote: string; primaryActionLabel: string; secondaryActionLabel: string; callActionLabel: string;
  statusToggleLabel: string; statusLabel: string; statusPlaceholder: string; statusNotePlaceholder: string;
  communityTitle: string; communityNote: string; communityPlaceholder: string;
  checklistIdentity: string; checklistService: string; publishLabel: string; centerLogoLabel: string;
  showWifi: boolean; showTableControls: boolean; showDietaryTags: boolean; ctaLabel?: string;
};

type Props = {
  /** Non-food sectors: replaces all cafe/food copy. Absent = cafe (unchanged). */
  sectorCopy?: SectorBuilderCopy;
  vibeSuggestions?: readonly string[];
  categorySuggestions?: readonly string[];
  form: WizardForm;
  setFormAction: Dispatch<SetStateAction<WizardForm>>;
  onPublish: () => void;
  publishing?: boolean;
  publishProgress?: { percentage: number; label: string } | null;
  onExit: () => void;
  publicPath: string;
};

const stepNames = ["Identity & cafe mode", "Menu & modifiers", "Service & payments", "Preview & publish"];
const sectorStepNames = ["Identity & brand", "Listings & details", "Booking, services & payments", "Preview & publish"];
const modes: { id: CafeMode; title: string; note: string }[] = [
  { id: "SIGNATURE", title: "Signature Coffee & Bakery", note: "Curated coffee, house bakery, and a slower specialty-cafe service rhythm." },
  { id: "BISTRO", title: "Cafe & Bakery", note: "A flexible drinks-and-pastries menu with relaxed seating and counter service." },
  { id: "COUNTER", title: "Counter & Quick Order", note: "Fast counter pickup, express table ordering, and walk-in-friendly service." },
];
const dietaryOptions = ["Vegetarian", "Vegan", "Gluten-Free", "Spicy", "Signature"];
const currencies = ["ETB", "USD", "EUR", "GBP", "KES", "AUD", "CAD", "CHF", "CNY", "INR", "JPY", "NGN", "RWF", "TZS", "UGX", "ZAR"];
const regionOptions = [["ET", "Ethiopia"], ["KE", "Kenya"], ["NG", "Nigeria"], ["RW", "Rwanda"], ["TZ", "Tanzania"], ["UG", "Uganda"], ["ZA", "South Africa"], ["US", "United States"], ["CA", "Canada"], ["GB", "United Kingdom"], ["EU", "European Union"], ["IN", "India"], ["AE", "United Arab Emirates"], ["AU", "Australia"], ["GLOBAL", "Global / Other"]] as const;
const originOptions = ["Yirgacheffe", "Sidama", "Harrar", "Guji", "Limu", "Custom origin"];
const moodOptions = ["Bright & citrusy", "Chocolatey & rich", "Floral & delicate", "Cozy & spiced", "Refreshing", "Custom mood"];
const phase1Filters = ["High Energy", "Cozy", "Iced", "Low Caffeine"] as const;
const cafeSocialPlaceholders: Record<CafeSocialPreset, string> = {
  telegram: "@username",
  whatsapp: "+251 9… or wa.me link",
  linkedin: "username or linkedin.com/in/…",
  x: "@username",
  instagram: "@username",
  youtube: "@channel or channel URL",
  tiktok: "@username",
  meeting: "calendly.com/username or meeting URL",
};

type UploadTarget = "logo" | "hero" | { itemIndex: number; photoIndex: number } | { promoIndex: number };
type UploadEnvelope = { data?: { url?: string; removed?: boolean }; error?: { message?: string } };

type RetailAttributeGroup = "apparel" | "specifications" | "consumables";
type RetailAttributeField = { section: "variants" | "slots"; key: string; label: string; placeholder: string };

const retailAttributeFields: Record<RetailAttributeGroup, readonly RetailAttributeField[]> = {
  apparel: [
    { section: "variants", key: "size", label: "Sizes · comma separated", placeholder: "S, M, L, XL" },
    { section: "variants", key: "color", label: "Colors · comma separated", placeholder: "Black, cream, navy" },
    { section: "variants", key: "material", label: "Materials · comma separated", placeholder: "Cotton, leather, canvas" },
  ],
  specifications: [
    { section: "slots", key: "sku", label: "SKU", placeholder: "SKU-001" },
    { section: "slots", key: "specs", label: "Specifications · comma separated", placeholder: "128 GB, 6.1-inch display" },
    { section: "slots", key: "warranty", label: "Warranty", placeholder: "12 months" },
  ],
  consumables: [
    { section: "slots", key: "packSize", label: "Pack size", placeholder: "500 g · pack of 6" },
    { section: "slots", key: "edition", label: "Edition", placeholder: "2026 edition" },
    { section: "slots", key: "condition", label: "Condition", placeholder: "New · sealed" },
  ],
};

const retailGroupBySector: Partial<Record<string, RetailAttributeGroup>> = {
  "boutique-clothing-store": "apparel",
  "footwear-accessories": "apparel",
  "jewelry-watch-shop": "apparel",
  "electronics-mobile-shop": "specifications",
  "hardware-construction": "specifications",
  "furniture-home-decor": "specifications",
  "supermarket-grocery": "consumables",
  "cosmetics-perfume-skincare": "consumables",
  "bookstore-stationery-gifts": "consumables",
};

export function retailItemAttributeDefaults(sectorId: string): NonNullable<WizardForm["menuItems"][number]["dynamicAttributes"]> | undefined {
  const group = retailGroupBySector[sectorId];
  if (!group) return undefined;
  const variants: Record<string, string[]> = {};
  const slots: Record<string, string[]> = {};
  for (const field of retailAttributeFields[group]) (field.section === "variants" ? variants : slots)[field.key] = [];
  return { ...(Object.keys(variants).length ? { variants } : {}), ...(Object.keys(slots).length ? { slots } : {}) };
}

function Input({ label, value, onChange, placeholder = "", type = "text" }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; type?: string }) {
  return <label className="block text-xs font-semibold text-stone-700">{label}<input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-4 focus:ring-stone-100" /></label>;
}

function Toggle({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-stone-200 bg-white p-3.5"><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-stone-800" /><span><span className="block text-xs font-semibold text-stone-800">{label}</span>{description ? <span className="mt-0.5 block text-[10px] leading-4 text-stone-500">{description}</span> : null}</span></label>;
}

function parseTags(value: string) {
  return [...new Set(value.split(",").map((tag) => tag.trim()).filter(Boolean))].slice(0, 20);
}

export default function CafeMenuBuilder({ form, setFormAction, onPublish, publishing, publishProgress, onExit, publicPath, sectorCopy, vibeSuggestions, categorySuggestions }: Props) {
  const copy = sectorCopy;
  const [activeStep, setActiveStep] = useState(0);
  const [uploading, setUploading] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [assetNotice, setAssetNotice] = useState("");
  const [uploadProgress, setUploadProgress] = useState<UploadProgressState>();
  const [progressTarget, setProgressTarget] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const settings = form.cafe;
  const updateCafe = (patch: Partial<WizardForm["cafe"]>) => setFormAction((current) => ({ ...current, cafe: { ...current.cafe, ...patch } }));
  const updateItem = (index: number, patch: Partial<WizardForm["menuItems"][number]>) => setFormAction((current) => ({ ...current, menuItems: current.menuItems.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) }));
  const retailGroup = retailGroupBySector[form.menuSectorId];
  const retailFields = retailGroup ? retailAttributeFields[retailGroup] : null;
  const updateRetailField = (index: number, field: RetailAttributeField, value: string) => setFormAction((current) => ({ ...current, menuItems: current.menuItems.map((item, itemIndex) => {
    if (itemIndex !== index) return item;
    const currentValues = item.dynamicAttributes?.[field.section] ?? {};
    return { ...item, dynamicAttributes: { ...item.dynamicAttributes, [field.section]: { ...currentValues, [field.key]: parseTags(value) } } };
  }) }));
  const isRetailMenu = Boolean(form.menuSectorId && form.menuSectorId in remainingSectorConfigs && sectorShellLabels(form.menuSectorId as RemainingSectorId, form.branding.brandName || form.title).retail);
  const isBeautyMenu = Boolean(form.menuSectorId && form.menuSectorId in remainingSectorConfigs && sectorShellLabels(form.menuSectorId as RemainingSectorId, form.branding.brandName || form.title).beauty);
  const updateItemDuration = (index: number, value: string) => setFormAction((current) => ({ ...current, menuItems: current.menuItems.map((item, itemIndex) => itemIndex === index ? { ...item, dynamicAttributes: { ...item.dynamicAttributes, slots: { ...item.dynamicAttributes?.slots, durationMinutes: value ? [value] : [] } } } : item) }));

  const itemPhotos = (item: WizardForm["menuItems"][number]) => [...new Set((item.imageUrls.length ? item.imageUrls : item.imageUrl ? [item.imageUrl] : []).map((url) => url.trim()).filter(Boolean))].slice(0, 3);
  const targetKey = (target: UploadTarget) => typeof target === "string" ? target : "itemIndex" in target ? `item-${target.itemIndex}-photo-${target.photoIndex}` : `promo-${target.promoIndex}`;
  const targetUrls = (target: UploadTarget): string[] => {
    if (target === "logo") return form.branding.logoUrl ? [form.branding.logoUrl] : [];
    if (target === "hero") return settings.heroImageUrl ? [settings.heroImageUrl] : [];
    if ("itemIndex" in target) return itemPhotos(form.menuItems[target.itemIndex] ?? emptyItem()).slice(target.photoIndex, target.photoIndex + 1);
    const url = settings.promoBanners[target.promoIndex]?.imageUrl;
    return url ? [url] : [];
  };
  const allDraftAssetUrls = (exclude?: UploadTarget): string[] => {
    const urls: string[] = [];
    if (exclude !== "logo") urls.push(form.branding.logoUrl);
    if (exclude !== "hero") urls.push(settings.heroImageUrl);
    form.menuItems.forEach((item, itemIndex) => itemPhotos(item).forEach((url, photoIndex) => {
      if (!(exclude && typeof exclude !== "string" && "itemIndex" in exclude && exclude.itemIndex === itemIndex && exclude.photoIndex === photoIndex)) urls.push(url);
    }));
    settings.promoBanners.forEach((banner, promoIndex) => {
      if (!(exclude && typeof exclude !== "string" && "promoIndex" in exclude && exclude.promoIndex === promoIndex)) urls.push(banner.imageUrl);
    });
    return [...new Set(urls.map((url) => url.trim()).filter(Boolean))];
  };

  function emptyItem(): WizardForm["menuItems"][number] {
    const dynamicAttributes = retailItemAttributeDefaults(form.menuSectorId);
    return { name: "", category: "", categoryDescription: "", priceETB: "", currency: settings.currency || "ETB", description: "", imageUrl: "", imageUrls: [], isAvailable: true, dietaryTags: [], originTags: [], moodTags: [], ...(dynamicAttributes ? { dynamicAttributes } : {}) };
  }

  async function requestAssetCleanup(urls: string[], retainedUrls: string[] = []): Promise<{ removed: number; retained: number }> {
    const retained = new Set(retainedUrls);
    const candidates = [...new Set(urls.map((url) => url.trim()).filter((url) => url && !retained.has(url)))];
    let removed = 0;
    for (const url of candidates) {
      const response = await fetch("/api/assets", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const result = await response.json() as UploadEnvelope;
      if (!response.ok) throw new Error(result.error?.message || "The stored asset could not be cleaned up.");
      if (result.data?.removed) removed += 1;
    }
    return { removed, retained: [...new Set(urls.map((url) => url.trim()).filter(Boolean))].length - candidates.length };
  }

  async function uploadImage(file: File | undefined, target: UploadTarget) {
    if (!file) return;
    setUploadError("");
    setAssetNotice("");
    const key = targetKey(target);
    const currentUrl = target === "logo" ? form.branding.logoUrl : target === "hero" ? settings.heroImageUrl : "itemIndex" in target ? itemPhotos(form.menuItems[target.itemIndex] ?? emptyItem())[target.photoIndex] ?? "" : settings.promoBanners[target.promoIndex]?.imageUrl ?? "";
    const replaceUrl = currentUrl && !allDraftAssetUrls(target).includes(currentUrl) ? currentUrl : undefined;
    let progress = createUploadProgress(file, "uploading");
    setProgressTarget(key);
    setUploadProgress(progress);
    setUploading(key);
    try {
      const uploaded = await uploadProfileFile(file, (transfer) => {
        progress = { ...progress, ...transfer, status: "uploading" };
        setUploadProgress(progress);
      }, replaceUrl);
      setFormAction((current) => {
        if (target === "logo") return { ...current, branding: { ...current.branding, logoUrl: uploaded.url } };
        if (target === "hero") return { ...current, cafe: { ...current.cafe, heroImageUrl: uploaded.url } };
        if ("itemIndex" in target) return { ...current, menuItems: current.menuItems.map((item, index) => {
          if (index !== target.itemIndex) return item;
          const photos = item.imageUrls.length ? [...item.imageUrls] : item.imageUrl ? [item.imageUrl] : [];
          photos[target.photoIndex] = uploaded.url;
          return { ...item, imageUrls: photos.slice(0, 3), imageUrl: photos[0] ?? "" };
        }) };
        return { ...current, cafe: { ...current.cafe, promoBanners: current.cafe.promoBanners.map((banner, index) => index === target.promoIndex ? { ...banner, imageUrl: uploaded.url } : banner) } };
      });
      setUploadProgress({ ...progress, status: "completed", percentage: 100, uploadedBytes: file.size, totalBytes: file.size });
      if (currentUrl && !replaceUrl) void requestAssetCleanup([currentUrl], allDraftAssetUrls(target)).catch((error: unknown) => setUploadError(error instanceof Error ? error.message : "The previous asset could not be cleaned up."));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "The image could not be uploaded.");
      setUploadProgress({ ...progress, status: "failed", error: error instanceof Error ? error.message : "The image could not be uploaded." });
    } finally {
      setUploading("");
    }
  }

  function clearAsset(target: UploadTarget) {
    setFormAction((current) => {
      if (target === "logo") return { ...current, branding: { ...current.branding, logoUrl: "" } };
      if (target === "hero") return { ...current, cafe: { ...current.cafe, heroImageUrl: "" } };
      if ("itemIndex" in target) return { ...current, menuItems: current.menuItems.map((item, index) => {
        if (index !== target.itemIndex) return item;
        const photos = item.imageUrls.length ? [...item.imageUrls] : item.imageUrl ? [item.imageUrl] : [];
        photos.splice(target.photoIndex, 1);
        return { ...item, imageUrls: photos.slice(0, 3), imageUrl: photos[0] ?? "" };
      }) };
      return { ...current, cafe: { ...current.cafe, promoBanners: current.cafe.promoBanners.map((banner, index) => index === target.promoIndex ? { ...banner, imageUrl: "" } : banner) } };
    });
    const key = targetKey(target);
    if (progressTarget === key) setUploadProgress(undefined);
  }

  async function removeAsset(target: UploadTarget) {
    const urls = targetUrls(target);
    clearAsset(target);
    setUploadError("");
    try {
      const result = await requestAssetCleanup(urls, allDraftAssetUrls(target));
      setAssetNotice(result.removed ? "Removed from this draft; unused stored media was deleted." : "Removed from this draft. Saved references are kept until the published menu is updated.");
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "The removed media could not be cleaned up.");
    }
  }

  async function deleteAsset(target: UploadTarget) {
    const urls = targetUrls(target);
    if (!urls.length) return;
    setUploadError("");
    setAssetNotice("");
    try {
      const result = await requestAssetCleanup(urls, allDraftAssetUrls(target));
      clearAsset(target);
      setAssetNotice(result.removed ? "Stored asset deleted and cleared from this draft." : "Cleared from this draft. Any saved references remain until the published menu is updated.");
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "The stored asset could not be deleted.");
    }
  }

  async function removeItem(index: number) {
    const removed = form.menuItems[index];
    setFormAction((current) => ({ ...current, menuItems: current.menuItems.filter((_, itemIndex) => itemIndex !== index) }));
    if (!removed) return;
    try {
      const retained = [form.branding.logoUrl, settings.heroImageUrl, ...form.menuItems.flatMap((item, itemIndex) => itemIndex === index ? [] : itemPhotos(item)), ...settings.promoBanners.map((banner) => banner.imageUrl)];
      const result = await requestAssetCleanup(itemPhotos(removed), retained);
      setAssetNotice(result.removed ? "Item removed and unused item photos deleted." : "Item removed. Saved photo references are cleaned up when the published menu is updated.");
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "The removed item photos could not be cleaned up.");
    }
  }

  async function removePromo(index: number) {
    const removed = settings.promoBanners[index];
    updateCafe({ promoBanners: settings.promoBanners.filter((_, bannerIndex) => bannerIndex !== index) });
    if (!removed?.imageUrl) return;
    try {
      const result = await requestAssetCleanup([removed.imageUrl], allDraftAssetUrls({ promoIndex: index }));
      setAssetNotice(result.removed ? "Promotion removed and its unused image deleted." : "Promotion removed. Saved image references are cleaned up when the published menu is updated.");
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "The removed promotion image could not be cleaned up.");
    }
  }

  function selectMode(mode: CafeMode) {
    if (sectorCopy) { updateCafe({ serviceMode: mode }); return; }
    const defaults = mode === "SIGNATURE"
      ? { reservationsEnabled: true, tableOrderingEnabled: false, hours: "Daily · 17:00–22:00" }
      : mode === "COUNTER"
        ? { reservationsEnabled: false, tableOrderingEnabled: true, hours: "Daily · 08:00–22:00" }
        : { reservationsEnabled: true, tableOrderingEnabled: true, hours: "Daily · 11:00–22:00" };
    updateCafe({ serviceMode: mode, ...defaults });
  }

  function addCategory(name: string) {
    if (settings.categoryOrder.includes(name)) return;
    updateCafe({ categoryOrder: [...settings.categoryOrder, name] });
  }

  function changeMarket(region: CafeMarket) {
    const methods = region === "CUSTOM"
      ? [{ id: `custom-${Date.now()}`, name: "", enabled: true, link: "", note: "" }]
      : cafePaymentPresets[region].map((method) => ({ ...method }));
    updateCafe({ paymentRegion: region, paymentMethods: methods });
  }

  function updatePaymentMethod(index: number, patch: Partial<CafePaymentMethod>) {
    updateCafe({ paymentMethods: settings.paymentMethods.map((method, methodIndex) => methodIndex === index ? { ...method, ...patch } : method) });
  }

  const activeBrandPreset = cafeBrandPresetById(settings.brandPresetId ?? "");
  const brandPrimary = (settings.brandPrimaryColor || activeBrandPreset?.primary || form.branding.accentColor || "#14532D").toUpperCase();
  const brandAccent = (settings.brandAccentColor || activeBrandPreset?.accent || "#D97706").toUpperCase();
  const brandSurface = (settings.brandSurfaceColor || activeBrandPreset?.surface || "#FBF7EE").toUpperCase();
  const brandInk = (settings.brandTextColor || "#292524").toUpperCase();
  const safeInk = (preferred: string, background: string) => {
    if (/^#[\da-f]{6}$/i.test(preferred) && colorContrastRatio(preferred, background) >= 4.5) return preferred;
    const suggested = getReadableTextColor(background);
    if (colorContrastRatio(suggested, background) >= 4.5) return suggested;
    return colorContrastRatio("#000000", background) >= 4.5 ? "#000000" : "#FFFFFF";
  };

  function applyBrandPreset(presetId: string) {
    const preset = cafeBrandPresetById(presetId);
    if (!preset) return;
    setFormAction((current) => ({
      ...current,
      branding: { ...current.branding, accentColor: preset.primary.toUpperCase(), ...(isScanSafeQrForeground(preset.primary) ? { qrForeground: preset.primary.toUpperCase() } : {}) },
      profile: { ...current.profile, ...(isScanSafeQrForeground(preset.primary) ? { qrEyeColor: preset.primary.toUpperCase() } : {}), qrPageBackground: "#FFFFFF" },
      cafe: { ...current.cafe, brandPresetId: preset.id, brandPrimaryColor: preset.primary.toUpperCase(), brandAccentColor: preset.accent.toUpperCase(), brandSurfaceColor: preset.surface.toUpperCase(), brandTextColor: getReadableTextColor(preset.surface) },
    }));
  }

  function applyBrandColor(field: "brandPrimaryColor" | "brandAccentColor" | "brandSurfaceColor", value: string) {
    const next = value.toUpperCase();
    setFormAction((current) => {
      const cafe = { ...current.cafe, [field]: next, brandPresetId: "custom" as const };
      if (field === "brandPrimaryColor") {
        return { ...current, branding: { ...current.branding, accentColor: next, ...(isScanSafeQrForeground(next) ? { qrForeground: next } : {}) }, profile: { ...current.profile, ...(isScanSafeQrForeground(next) ? { qrEyeColor: next } : {}) }, cafe };
      }
      return { ...current, cafe };
    });
  }

  function setSocialMainPage(preset: CafeSocialPreset, visible: boolean) {
    updateCafe({ socialMainPage: { ...(settings.socialMainPage ?? {}), [preset]: visible } });
  }

  function setSocialProfile(preset: CafeSocialPreset, value: string) {
    updateCafe({ socialProfiles: { ...(settings.socialProfiles ?? {}), [preset]: value } });
  }

  const customSocialLinks = settings.customSocialLinks ?? settings.socialLinks;
  function updateCustomSocialLinks(rows: { platform: string; label: string; url: string }[]) {
    updateCafe({ customSocialLinks: rows, socialLinks: isRetailMenu ? rows : [] });
  }

  async function copyPublicUrl() {
    if (!publicPath) return;
    try {
      await navigator.clipboard.writeText(new URL(publicPath, window.location.origin).toString());
      setCopyMessage("Public URL copied");
    } catch {
      setCopyMessage("Copy is unavailable in this browser");
    }
  }

  const categories = settings.categoryOrder;
  const namedItems = form.menuItems.filter((item) => item.name.trim());
  const assetActions = (target: UploadTarget, url: string) => url ? <div className="mt-2 flex flex-wrap gap-2"><button type="button" disabled={Boolean(uploading)} onClick={() => void removeAsset(target)} className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-stone-600 disabled:opacity-50">Remove & clean up</button><button type="button" disabled={Boolean(uploading)} onClick={() => void deleteAsset(target)} className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-rose-700 disabled:opacity-50">Delete stored file</button></div> : null;
  const progressFor = (targetKey: string) => progressTarget === targetKey ? <UploadProgressFeedback state={uploadProgress} /> : null;

  return <div className="space-y-5">
    <div className="rounded-2xl border border-stone-200 bg-[#fbfaf7] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500">{copy ? `${copy.identityTitle.split(" identity")[0]} · Step ${activeStep + 1} of 4` : "Cafe & Coffee Shop · Step "}{copy ? "" : `${activeStep + 1} of 4`}</p><h2 className="mt-1 text-lg font-semibold tracking-tight text-stone-900">{copy ? sectorStepNames[activeStep] : stepNames[activeStep]}</h2></div><span className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-stone-600">{activeStep + 1}/4</span></div>
      <div className="mt-4 flex gap-1.5" aria-hidden="true">{stepNames.map((name, index) => <span key={name} className={`h-1.5 flex-1 rounded-full ${index <= activeStep ? "bg-stone-800" : "bg-stone-200"}`} />)}</div>
    </div>

    {activeStep === 0 ? <div className="space-y-5">
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
        <div><h3 className="text-sm font-semibold text-stone-900">{copy?.identityTitle ?? "Cafe identity"}</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">{copy ? "Set the first impression visitors see when they scan your QR." : "Set the first impression your guests see when they scan the table QR."}</p></div>
        <div className="grid gap-3 sm:grid-cols-2"><Input label={copy?.nameLabel ?? "Cafe name"} value={form.title} onChange={(value) => setFormAction({ ...form, title: value, branding: { ...form.branding, brandName: form.branding.brandName || value } })} placeholder={copy?.namePlaceholder ?? "Atelier Cafe"} /><Input label="Tagline / signature" value={settings.tagline} onChange={(value) => updateCafe({ tagline: value })} placeholder={copy?.taglinePlaceholder ?? "Seasonal ingredients, thoughtfully served"} /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3"><p className="text-xs font-semibold text-stone-700">Brand logo</p><div className="mt-2 flex items-center gap-3">{form.branding.logoUrl ? <img src={form.branding.logoUrl} alt={copy ? "Logo preview" : "Cafe logo preview"} className="h-12 w-12 rounded-xl bg-white object-contain p-1" /> : <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-xs font-bold text-stone-400">LOGO</span>}<label className="cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-2 text-[10px] font-bold text-stone-700">{uploading === "logo" ? "Uploading…" : form.branding.logoUrl ? "Replace logo" : "Upload logo"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={Boolean(uploading)} onChange={(event) => { void uploadImage(event.currentTarget.files?.[0], "logo"); event.currentTarget.value = ""; }} /></label></div>{progressFor("logo")}{assetActions("logo", form.branding.logoUrl)}</div>
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3"><p className="text-xs font-semibold text-stone-700">Hero cover</p>{settings.heroImageUrl ? <img src={settings.heroImageUrl} alt={copy ? "Cover preview" : "Cafe hero preview"} className="mt-2 h-12 w-full rounded-lg object-cover" /> : <div className="mt-2 grid h-12 place-items-center rounded-lg bg-stone-200 text-[10px] text-stone-500">{copy?.heroPlaceholder ?? "Wide cafe room or signature item photo"}</div>}<label className="mt-2 inline-flex cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-2 text-[10px] font-bold text-stone-700">{uploading === "hero" ? "Uploading…" : settings.heroImageUrl ? "Replace cover" : "Upload cover"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={Boolean(uploading)} onChange={(event) => { void uploadImage(event.currentTarget.files?.[0], "hero"); event.currentTarget.value = ""; }} /></label>{progressFor("hero")}{assetActions("hero", settings.heroImageUrl)}</div>
        </div>
        {uploadError ? <p role="alert" className="text-xs text-rose-700">{uploadError}</p> : null}{assetNotice ? <p role="status" className="text-xs text-stone-600">{assetNotice}</p> : null}
        <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-semibold text-stone-700">{copy?.vibeLabel ?? "Cafe vibe tags"}<div className="mt-2 flex flex-wrap gap-1.5">{(copy && vibeSuggestions ? vibeSuggestions : ["Specialty Coffee", "Ethiopian Roast", "Workspace Friendly", "House Bakery", "Outdoor Seating"]).map((tag) => <button type="button" key={tag} onClick={() => updateCafe({ vibeTags: settings.vibeTags.includes(tag) ? settings.vibeTags.filter((value) => value !== tag) : [...settings.vibeTags, tag] })} className={`rounded-full border px-2.5 py-1.5 text-[9px] font-semibold ${settings.vibeTags.includes(tag) ? "border-amber-800 bg-amber-800 text-white" : "border-stone-200 bg-white text-stone-600"}`}>{tag}</button>)}</div></label>{!copy || copy.showWifi ? <div className="rounded-xl border border-stone-200 bg-stone-50 p-3"><Toggle label="Customer Wi-Fi" description="Show a masked, copyable guest network card." checked={settings.wifiEnabled} onChange={(value) => updateCafe({ wifiEnabled: value })} />{settings.wifiEnabled ? <div className="mt-2 grid gap-2 sm:grid-cols-2"><Input label="SSID" value={settings.wifiSsid} onChange={(value) => updateCafe({ wifiSsid: value })} placeholder="Cafe Guest" /><Input label="Password" value={settings.wifiPassword} onChange={(value) => updateCafe({ wifiPassword: value })} placeholder="••••••••" /></div> : null}</div> : null}</div>
      </section>
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5" aria-labelledby="cafe-brand-identity-title">
        <div><h3 id="cafe-brand-identity-title" className="text-sm font-semibold text-stone-900">{copy?.brandTitle ?? "Cafe brand identity"}</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">{copy?.brandNote ?? "Choose a curated identity for your cafe style, or fine-tune the primary and accent colors. The choice updates the live preview, the public cafe view, and the QR colors immediately."}</p></div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label={copy ? "Brand identity presets" : "Cafe brand identity presets"}>
          {cafeBrandPresets.map((preset) => {
            const selected = (settings.brandPresetId ?? "") === preset.id;
            return <button key={preset.id} type="button" role="radio" aria-checked={selected} onClick={() => applyBrandPreset(preset.id)} className={`rounded-xl border p-3 text-left transition ${selected ? "border-stone-800 bg-stone-50 ring-1 ring-stone-800" : "border-stone-200 bg-white hover:bg-stone-50"}`}>
              <span className="flex items-center gap-2">
                <span className="flex -space-x-1.5" aria-hidden="true">
                  <span className="h-6 w-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: preset.primary }} />
                  <span className="h-6 w-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: preset.accent }} />
                  <span className="h-6 w-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: preset.surface }} />
                </span>
                <span className="min-w-0"><span className="block truncate text-xs font-semibold text-stone-900">{copy ? (["Classic", "Natural", "Minimal", "Bold", "Warm", "Fresh", "Vibrant", "Calm", "Precise", "Coastal", "Premium", "Garden"][(cafeBrandPresets.findIndex((row) => row.id === preset.id))] ?? "Palette") : preset.name}</span></span>
                {selected ? <span className="ml-auto grid h-5 w-5 shrink-0 place-items-center rounded-full bg-stone-800 text-[10px] font-bold text-white" aria-hidden="true">✓</span> : null}
              </span>
              <span className="mt-1.5 block text-[10px] leading-4 text-stone-500">{copy ? "Curated palette for your brand" : preset.note}</span>
              <span className="mt-1 block font-mono text-[9px] text-stone-400">{preset.primary.toUpperCase()} · {preset.accent.toUpperCase()}</span>
            </button>;
          })}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs font-semibold text-stone-700">
            <input type="color" aria-label="Custom primary color" value={brandPrimary} onChange={(event) => applyBrandColor("brandPrimaryColor", event.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
            <span><span className="block">Primary color</span><span className="mt-0.5 block font-mono text-[11px] text-stone-500">{brandPrimary}</span></span>
          </label>
          <label className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs font-semibold text-stone-700">
            <input type="color" aria-label="Custom accent color" value={brandAccent} onChange={(event) => applyBrandColor("brandAccentColor", event.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
            <span><span className="block">Accent color</span><span className="mt-0.5 block font-mono text-[11px] text-stone-500">{brandAccent}</span></span>
          </label>
          <label className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs font-semibold text-stone-700">
            <input type="color" aria-label="Custom surface color" value={brandSurface} onChange={(event) => applyBrandColor("brandSurfaceColor", event.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
            <span><span className="block">Surface color</span><span className="mt-0.5 block font-mono text-[11px] text-stone-500">{brandSurface}</span></span>
          </label>
          <label className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs font-semibold text-stone-700">
            <input type="color" aria-label="Preferred text ink color" value={brandInk} onChange={(event) => updateCafe({ brandTextColor: event.target.value.toUpperCase(), brandPresetId: "custom" })} className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
            <span><span className="block">Text ink</span><span className="mt-0.5 block font-mono text-[11px] text-stone-500">{brandInk}</span></span>
          </label>
        </div>
        <p className="text-[10px] leading-4 text-stone-500">Current identity: <strong className="text-stone-700">{activeBrandPreset ? activeBrandPreset.name : "Custom colors"}</strong>. Text ink is automatically replaced with a high-contrast fallback on any brand color where it would be hard to read. Primary color updates QR ink and eye color only when scan-safe.</p>
        <div className="flex items-center gap-3 rounded-xl border border-stone-200 p-3" style={{ backgroundColor: brandSurface }}>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-black" style={{ backgroundColor: brandPrimary, color: safeInk(brandInk, brandPrimary) }}>{(form.title.trim().slice(0, 1) || "R").toUpperCase()}</span>
          <span className="min-w-0"><span className="block truncate text-sm font-semibold" style={{ color: safeInk(brandInk, brandSurface) }}>{form.title.trim() || (copy ? "Your business" : "Your cafe")}</span><span className="mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold" style={{ backgroundColor: brandAccent, color: safeInk(brandInk, brandAccent) }}>{copy?.primaryActionLabel ?? "Order at Table"}</span></span>
        </div>
      </section>
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">{copy?.serviceModeTitle ?? "Service mode preset"}</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">Choose the closest style; you can adjust the defaults below.</p></div><div className="grid gap-2">{(copy ? copy.serviceModes.map((mode, i) => ({ ...mode, id: (["SIGNATURE","BISTRO","COUNTER"] as const)[i] ?? "SIGNATURE" })) : modes).map((mode) => <button key={mode.id} type="button" onClick={() => selectMode(mode.id)} aria-pressed={settings.serviceMode === mode.id} className={`rounded-xl border p-3 text-left transition ${settings.serviceMode === mode.id ? "border-stone-800 bg-stone-100 ring-1 ring-stone-800" : "border-stone-200 bg-white hover:bg-stone-50"}`}><span className="block text-xs font-semibold text-stone-900">{mode.title}</span><span className="mt-1 block text-[10px] leading-4 text-stone-500">{mode.note}</span></button>)}</div></section>
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-semibold text-stone-900">Hours, location & contact</h3><div className="grid gap-3 sm:grid-cols-2"><Input label="Operating hours" value={settings.hours} onChange={(value) => updateCafe({ hours: value })} placeholder="Mon–Sun · 11:00–22:00" />{copy ? null : <Input label="Table count" value={settings.tableCount} onChange={(value) => updateCafe({ tableCount: value })} type="number" placeholder="24" />}<Input label="Address / location" value={settings.address} onChange={(value) => updateCafe({ address: value })} placeholder="Bole, Addis Ababa" /><Input label="Dress code / guest note" value={settings.dressCodeNote} onChange={(value) => updateCafe({ dressCodeNote: value })} placeholder="Smart casual · please arrive on time" /><Input label="Contact phone" value={settings.contactPhone} onChange={(value) => updateCafe({ contactPhone: value })} placeholder="+251…" type="tel" /><Input label="Contact email" value={settings.contactEmail} onChange={(value) => updateCafe({ contactEmail: value })} placeholder={copy ? "hello@yourbusiness.com" : "hello@cafe.com"} type="email" /></div><Toggle label="Currently open" description="Shows an open or closed status in the guest preview." checked={settings.isOpen} onChange={(value) => updateCafe({ isOpen: value })} />
        <div className="space-y-3 rounded-2xl border border-stone-200 p-4">
          <div><h4 className="text-xs font-semibold text-stone-700">Social & messaging profiles</h4><p className="mt-0.5 text-[11px] leading-5 text-stone-500">Enter a username or handle; profile links are built automatically. Paste a full profile URL when you prefer.</p></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {cafeSocialPresets.map((platform) => {
              const value = settings.socialProfiles?.[platform] ?? "";
              const builtUrl = value.trim() ? normalizeVCardSocialUrl(platform as VCardSocialPreset, value) : "";
              return <div key={platform} className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs font-semibold text-stone-700">
                <label className="block">
                <span className="flex items-center gap-2"><VCardIcon name={platform} size={17} />{cafeSocialLabels[platform]}</span>
                <input type="text" dir="auto" value={value} onChange={(event) => setSocialProfile(platform, event.target.value)} placeholder={cafeSocialPlaceholders[platform]} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-4 focus:ring-stone-100" />
                {builtUrl ? <span className="mt-1 block truncate font-mono text-[10px] font-normal text-stone-400" title={builtUrl}>{builtUrl}</span> : value.trim() ? <span className="mt-1 block text-[10px] font-normal text-rose-600">Enter a valid handle or profile URL</span> : null}
                </label>
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-[10px] font-semibold text-stone-600"><input type="checkbox" checked={settings.socialMainPage?.[platform] === true} onChange={(event) => setSocialMainPage(platform, event.target.checked)} className="h-3.5 w-3.5 rounded accent-stone-800" />Show on main page</label>
              </div>;
            })}
          </div>
          <div className="flex items-center justify-between gap-3"><div><h4 className="text-xs font-semibold text-stone-700">Custom links</h4><p className="mt-0.5 text-[11px] leading-5 text-stone-500">Add a label and URL for any other profile or destination.</p></div><button type="button" onClick={() => updateCustomSocialLinks([...customSocialLinks, { platform: "Custom", label: "", url: "" }])} className="shrink-0 rounded-lg border border-stone-200 px-3 py-2 text-[10px] font-bold text-stone-700 hover:border-stone-400">＋ Add custom link</button></div>
          {customSocialLinks.map((link, index) => (
            <div key={index} className="grid gap-2 rounded-xl bg-stone-50 p-3 sm:grid-cols-[1fr_1.5fr_auto]">
              <Input label="Link label" value={link.label} onChange={(value) => updateCustomSocialLinks(customSocialLinks.map((row, rowIndex) => rowIndex === index ? { ...row, platform: "Custom", label: value } : row))} placeholder="Follow us" />
              <Input label="Link URL" value={link.url} onChange={(value) => updateCustomSocialLinks(customSocialLinks.map((row, rowIndex) => rowIndex === index ? { ...row, url: value } : row))} placeholder="https://…" type="url" />
              <button type="button" onClick={() => updateCustomSocialLinks(customSocialLinks.filter((_, rowIndex) => rowIndex !== index))} aria-label="Remove custom link" className="self-end rounded-lg px-2 py-2 text-xs text-rose-700">Remove</button>
            </div>
          ))}
        </div>
      </section>
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">Global region, currency & payments</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">{copy ? "Choose your operating region and default currency." : "Choose the cafe’s operating region and default currency. Ethiopia payment rails remain available, while global markets can use card, wallet, or custom methods."}</p></div><div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-semibold text-stone-700">Country / region<select value={settings.countryRegion} onChange={(event) => updateCafe({ countryRegion: event.target.value })} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal">{regionOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="block text-xs font-semibold text-stone-700">Default currency<select value={settings.currency} onChange={(event) => { updateCafe({ currency: event.target.value }); setFormAction((current) => ({ ...current, menuItems: current.menuItems.map((item) => item.currency === settings.currency ? { ...item, currency: event.target.value } : item) })); }} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal">{currencies.map((currency) => <option key={currency} value={currency}>{currency}</option>)}</select></label></div></section>
    </div> : null}

    {activeStep === 1 ? <div className="space-y-5">
      <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-sm font-semibold text-stone-900">{copy?.categoriesTitle ?? "Menu categories"}</h3><p className="mt-1 text-[11px] text-stone-500">{copy?.categoriesNote ?? "Edit the category names and move them into the order guests will browse."}</p></div><span className="text-[10px] text-stone-400">Drag-free ↑ ↓ ordering</span></div>
        <div className="mt-3 space-y-2">{categories.map((category, index) => <div key={`${category}-${index}`} className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 p-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white text-[10px] font-bold text-stone-500">{index + 1}</span><input aria-label={`${copy ? "Category" : "Menu category"} ${index + 1}`} value={category} onChange={(event) => { const next = [...categories]; next[index] = event.target.value; const renamed = event.target.value; setFormAction((current) => ({ ...current, cafe: { ...current.cafe, categoryOrder: next }, menuItems: current.menuItems.map((item) => item.category === category ? { ...item, category: renamed } : item) })); }} className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs" /><button type="button" aria-label={`Move ${category} up`} disabled={index === 0} onClick={() => { const next = [...categories]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; updateCafe({ categoryOrder: next }); }} className="rounded-md border bg-white px-2 py-1 text-xs disabled:opacity-30">↑</button><button type="button" aria-label={`Move ${category} down`} disabled={index === categories.length - 1} onClick={() => { const next = [...categories]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; updateCafe({ categoryOrder: next }); }} className="rounded-md border bg-white px-2 py-1 text-xs disabled:opacity-30">↓</button><button type="button" aria-label={`Remove ${category}`} onClick={() => { const fallback = categories.find((name) => name !== category) || "Mains"; updateCafe({ categoryOrder: categories.filter((name) => name !== category) }); setFormAction((current) => ({ ...current, menuItems: current.menuItems.map((item) => item.category === category ? { ...item, category: fallback } : item) })); }} className="rounded-md px-2 py-1 text-sm text-stone-400 hover:bg-rose-50 hover:text-rose-700">×</button></div>)}</div>
        <div className="mt-3 flex flex-wrap gap-1.5">{(copy && categorySuggestions ? categorySuggestions : cafeCategorySuggestions).filter((suggestion) => !categories.includes(suggestion)).map((suggestion) => <button key={suggestion} type="button" onClick={() => addCategory(suggestion)} className="rounded-full border border-stone-200 bg-white px-2.5 py-1.5 text-[9px] font-semibold text-stone-600 hover:bg-stone-50">＋ {suggestion}</button>)}<button type="button" onClick={() => addCategory(`New category ${categories.length + 1}`)} className="rounded-full border border-dashed border-stone-300 px-2.5 py-1.5 text-[9px] font-semibold text-stone-600">＋ Custom category</button></div>
      </section>
      {copy ? null : <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">Mood & caffeine discovery filters</h3><p className="mt-1 text-[11px] text-stone-500">Choose the exact visitor chips shown above the menu. Item tags use the same values.</p></div><div className="flex flex-wrap gap-1.5">{phase1Filters.map((filter) => { const selected = settings.moodFilters.includes(filter); return <button type="button" key={filter} onClick={() => updateCafe({ moodFilters: selected ? settings.moodFilters.filter((value) => value !== filter) : [...settings.moodFilters, filter], moodFilter: selected && settings.moodFilter === filter ? "" : settings.moodFilter || filter })} className={`rounded-full border px-2.5 py-1.5 text-[9px] font-semibold ${selected ? "border-amber-800 bg-amber-800 text-white" : "border-stone-200 bg-white text-stone-600"}`}>{filter}</button>; })}</div></section>}
      <section className="space-y-3">{form.menuItems.map((item, index) => <article key={index} className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div className="mb-3 flex items-center justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-stone-400">{copy?.itemEyebrow ?? "DISH"} {String(index + 1).padStart(2, "0")}</p><h3 className="mt-0.5 text-sm font-semibold text-stone-900">{item.name || "New item"}</h3></div><button type="button" onClick={() => void removeItem(index)} className="rounded-lg px-2 py-1 text-xs font-semibold text-rose-700">Remove item & clean up</button></div>
        <div className="grid gap-3 sm:grid-cols-2"><Input label={copy?.itemNameLabel ?? "Item name"} value={item.name} onChange={(value) => updateItem(index, { name: value })} placeholder={copy?.itemNamePlaceholder ?? "Wild mushroom risotto"} /><label className="block text-xs font-semibold text-stone-700">Category<select value={item.category} onChange={(event) => { const category = event.target.value; updateItem(index, { category, categoryDescription: item.categoryDescription }); if (category && !categories.includes(category)) addCategory(category); }} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal text-stone-900">{categories.map((category) => <option key={category} value={category}>{category}</option>)}{item.category && !categories.includes(item.category) ? <option value={item.category}>{item.category}</option> : null}</select></label></div>
        <label className="mt-3 block text-xs font-semibold text-stone-700">Description · 1–2 lines<textarea value={item.description} onChange={(event) => updateItem(index, { description: event.target.value })} rows={2} maxLength={240} placeholder={copy?.itemDescriptionPlaceholder ?? "A short, vivid description of the item and its ingredients."} className="mt-1.5 w-full resize-y rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal text-stone-900 outline-none focus:border-stone-500 focus:ring-4 focus:ring-stone-100" /></label>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_110px]"><Input label="Price" value={item.priceETB} onChange={(value) => updateItem(index, { priceETB: value })} placeholder="850" type="number" /><label className="block text-xs font-semibold text-stone-700">Currency<select value={item.currency || "ETB"} onChange={(event) => updateItem(index, { currency: event.target.value })} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal">{currencies.map((currency) => <option key={currency} value={currency}>{currency}</option>)}</select></label></div>
        {retailFields ? <section className="mt-3 rounded-xl border border-amber-100 bg-[#fbf7ee] p-3"><p className="mb-2 text-xs font-semibold text-stone-800">Product attributes</p><div className="grid gap-3 sm:grid-cols-2">{retailFields.map((field) => <Input key={`${field.section}-${field.key}`} label={field.label} value={(item.dynamicAttributes?.[field.section]?.[field.key] ?? []).join(", ")} onChange={(value) => updateRetailField(index, field, value)} placeholder={field.placeholder} />)}</div></section> : null}
        {isBeautyMenu ? <label className="mt-3 block text-xs font-semibold text-stone-700">Duration (minutes)<input type="number" min="1" step="1" inputMode="numeric" value={item.dynamicAttributes?.slots?.durationMinutes?.[0] ?? ""} onChange={(event) => updateItemDuration(index, event.target.value)} aria-label={`Duration in minutes for ${item.name || `service ${index + 1}`}`} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal text-stone-900 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100" /></label> : null}
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-start"><div><p className="text-xs font-semibold text-stone-700">Item photos · up to 3</p><div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">{itemPhotos(item).map((url, photoIndex) => { const target = { itemIndex: index, photoIndex }; const key = targetKey(target); return <div key={`${url}-${photoIndex}`} className="rounded-xl border border-stone-200 bg-stone-50 p-2"><img src={url} alt={`${item.name || "Item"} photo ${photoIndex + 1} preview`} className="h-24 w-full rounded-lg object-cover" /><label className="mt-2 inline-flex cursor-pointer rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-[10px] font-bold text-stone-700">{uploading === key ? "Uploading…" : "Replace photo"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={Boolean(uploading)} onChange={(event) => { void uploadImage(event.currentTarget.files?.[0], target); event.currentTarget.value = ""; }} /></label>{progressFor(key)}{assetActions(target, url)}</div>; })}</div>{itemPhotos(item).length < 3 ? <label className="mt-2 inline-flex cursor-pointer rounded-lg border border-dashed border-stone-300 bg-white px-3 py-2 text-[10px] font-bold text-stone-700">＋ Add photo ({itemPhotos(item).length}/3)<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={Boolean(uploading)} onChange={(event) => { void uploadImage(event.currentTarget.files?.[0], { itemIndex: index, photoIndex: itemPhotos(item).length }); event.currentTarget.value = ""; }} /></label> : <p className="mt-2 text-[10px] text-stone-500">Three photos added; remove or replace one to change the gallery.</p>}{progressFor(`item-${index}-photo-${itemPhotos(item).length}`)}</div><Toggle label="Available to guests" checked={item.isAvailable} onChange={(value) => updateItem(index, { isAvailable: value })} /></div>
        {copy ? null : <div className="mt-3"><p className="text-xs font-semibold text-stone-700">Dietary & allergen tags</p><div className="mt-2 flex flex-wrap gap-1.5">{dietaryOptions.map((tag) => { const selected = item.dietaryTags.includes(tag); return <button key={tag} type="button" aria-pressed={selected} onClick={() => updateItem(index, { dietaryTags: selected ? item.dietaryTags.filter((entry) => entry !== tag) : [...item.dietaryTags, tag] })} className={`rounded-full border px-2.5 py-1.5 text-[9px] font-semibold ${selected ? "border-stone-700 bg-stone-800 text-white" : "border-stone-200 bg-white text-stone-600"}`}>{tag}</button>; })}</div></div>}
        <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50/50 p-3"><p className="text-xs font-semibold text-stone-700">{copy?.itemOptionsLabel ?? "Cafe drink & pastry modifiers"}</p><div className="mt-2 flex flex-wrap gap-1.5">{(copy ? copy.itemOptions : ["Hot / Iced", "Size", "Milk / Alt-milk", "Shot / Strength", "Sweetness / Roast notes"]).map((group) => <button type="button" key={group} onClick={() => { if (item.modifiers?.some((modifier) => modifier.group === group)) return; updateItem(index, { modifiers: [...(item.modifiers ?? []), { group, options: group === "Hot / Iced" ? ["Hot", "Iced"] : group === "Size" ? ["Small", "Regular", "Large"] : [] }] }); }} className="rounded-full border border-amber-200 bg-white px-2.5 py-1.5 text-[9px] font-semibold text-amber-900">+ {group}</button>)}{(item.modifiers ?? []).map((modifier) => <span key={modifier.group} className="max-w-full rounded-full bg-amber-100 px-2.5 py-1.5 text-[9px] font-semibold text-amber-950">{modifier.group}: {modifier.options.join(" / ") || "configure"}</span>)}</div></div>        {copy ? <div className="mt-3 rounded-xl border border-stone-200 bg-stone-50 p-3"><p className="text-xs font-semibold text-stone-700">{copy.itemTagsLabel}</p><div className="mt-2 flex flex-wrap gap-1.5">{copy.itemTagGroups.flatMap((g) => g.options).map((tag) => { const selected = item.dietaryTags.includes(tag); return <button type="button" key={tag} aria-pressed={selected} onClick={() => updateItem(index, { dietaryTags: selected ? item.dietaryTags.filter((entry) => entry !== tag) : [...item.dietaryTags, tag] })} className={`rounded-full border px-2.5 py-1.5 text-[9px] font-semibold ${selected ? "border-stone-700 bg-stone-800 text-white" : "border-stone-200 bg-white text-stone-600"}`}>{tag}</button>; })}</div></div> : null}
        {!copy ? <div className="mt-3 rounded-xl border border-stone-200 bg-stone-50 p-3"><p className="text-xs font-semibold text-stone-700">Roast / origin tags</p><div className="mt-2 flex flex-wrap gap-1.5">{originOptions.map((tag) => { const selected = item.originTags?.includes(tag); return <button type="button" key={tag} onClick={() => updateItem(index, { originTags: selected ? (item.originTags ?? []).filter((value) => value !== tag) : [...(item.originTags ?? []), tag] })} className={`rounded-full border px-2.5 py-1.5 text-[9px] font-semibold ${selected ? "border-stone-700 bg-stone-800 text-white" : "border-stone-200 bg-white text-stone-600"}`}>{tag}</button>; })}</div><Input label="Custom origin tags · comma separated" value={(item.originTags ?? []).filter((tag) => !originOptions.includes(tag)).join(", ")} onChange={(value) => updateItem(index, { originTags: [...(item.originTags ?? []).filter((tag) => originOptions.includes(tag)), ...parseTags(value).slice(0, 6)] })} placeholder="Volcanic soil, washed process" /><div className="mt-2 flex flex-wrap gap-1.5">{phase1Filters.map((mood) => <button type="button" key={mood} onClick={() => updateItem(index, { moodTags: (item.moodTags ?? []).includes(mood) ? (item.moodTags ?? []).filter((value) => value !== mood) : [...(item.moodTags ?? []), mood] })} className={`rounded-full border px-2.5 py-1.5 text-[9px] font-semibold ${(item.moodTags ?? []).includes(mood) ? "border-amber-700 bg-amber-700 text-white" : "border-stone-200 bg-white text-stone-600"}`}>{mood}</button>)}{moodOptions.slice(0, 5).map((mood) => <button type="button" key={mood} onClick={() => updateItem(index, { moodTags: (item.moodTags ?? []).includes(mood) ? (item.moodTags ?? []).filter((value) => value !== mood) : [...(item.moodTags ?? []), mood] })} className={`rounded-full border px-2.5 py-1.5 text-[9px] font-semibold ${(item.moodTags ?? []).includes(mood) ? "border-amber-700 bg-amber-700 text-white" : "border-stone-200 bg-white text-stone-600"}`}>{mood}</button>)}</div></div> : null}
      </article>)}
        <button type="button" onClick={() => setFormAction((current) => ({ ...current, menuItems: [...current.menuItems, { ...emptyItem(), category: categories[0] || (copy ? "General" : "Mains") }] }))} className="w-full rounded-xl border border-dashed border-stone-300 bg-white px-4 py-3 text-xs font-bold text-stone-700 hover:bg-stone-50">＋ Add item</button>
        <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">Optional promo / ad strip</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">Filled promotions cycle below the public menu. Empty banners stay hidden from guests; up to 10 slides are supported.</p></div>
          {settings.promoBanners.map((banner, index) => { const target = { promoIndex: index }; return <article key={index} className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-3"><div className="flex items-center justify-between gap-2"><p className="text-[10px] font-bold uppercase tracking-wide text-stone-500">PROMOTION {String(index + 1).padStart(2, "0")}</p><button type="button" onClick={() => void removePromo(index)} className="rounded-lg px-2 py-1 text-[10px] font-semibold text-rose-700">Remove & clean up</button></div><Input label="Headline" value={banner.title} onChange={(value) => updateCafe({ promoBanners: settings.promoBanners.map((row, rowIndex) => rowIndex === index ? { ...row, title: value } : row) })} placeholder={copy ? "Weekend offer · 15% off" : "Weekend brunch · 15% off"} /><label className="block text-xs font-semibold text-stone-700">Details<textarea value={banner.text} onChange={(event) => updateCafe({ promoBanners: settings.promoBanners.map((row, rowIndex) => rowIndex === index ? { ...row, text: event.target.value } : row) })} rows={2} maxLength={400} placeholder="A short offer or announcement" className="mt-1.5 w-full resize-y rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal text-stone-900" /></label><Input label="Destination link (optional)" value={banner.link} onChange={(value) => updateCafe({ promoBanners: settings.promoBanners.map((row, rowIndex) => rowIndex === index ? { ...row, link: value } : row) })} placeholder="https://…" type="url" /><div className="flex flex-wrap items-center gap-3">{banner.imageUrl ? <img src={banner.imageUrl} alt="Promotion preview" className="h-20 w-28 rounded-xl object-cover" /> : null}<label className="inline-flex cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-2 text-[10px] font-bold text-stone-700">{uploading === targetKey(target) ? "Uploading…" : banner.imageUrl ? "Replace image" : "Upload image"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={Boolean(uploading)} onChange={(event) => { void uploadImage(event.currentTarget.files?.[0], target); event.currentTarget.value = ""; }} /></label>{assetActions(target, banner.imageUrl)}{progressFor(targetKey(target))}</div></article>; })}
          {settings.promoBanners.length < 10 ? <button type="button" onClick={() => updateCafe({ promoBanners: [...settings.promoBanners, { title: "", text: "", imageUrl: "", link: "" }] })} className="w-full rounded-xl border border-dashed border-stone-300 px-4 py-3 text-xs font-bold text-stone-700">＋ Add promotion</button> : null}
        </section>
        {uploadError ? <p role="alert" className="text-xs text-rose-700">{uploadError}</p> : null}{assetNotice ? <p role="status" className="text-xs text-stone-600">{assetNotice}</p> : null}
      </section>
    </div> : null}

    {activeStep === 2 ? <div className="space-y-5">
      <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">{copy?.serviceTitle ?? "Cafe service modes"}</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">{copy?.serviceNote ?? "Configure table ordering, counter pickup, takeaway, and barista calls."}</p></div>{copy ? <div className="grid gap-2 sm:grid-cols-3"><Toggle label={copy.primaryActionLabel} checked={settings.tableOrderingEnabled} onChange={(value) => updateCafe({ tableOrderingEnabled: value })} /><Toggle label={copy.secondaryActionLabel} checked={settings.pickupEnabled} onChange={(value) => updateCafe({ pickupEnabled: value, takeawayEnabled: value })} /><Toggle label={copy.callActionLabel} checked={settings.callBaristaEnabled} onChange={(value) => updateCafe({ callBaristaEnabled: value })} /></div> : <><div className="grid gap-2 sm:grid-cols-3"><Toggle label="Express table ordering" description="Use the table range and cart flow." checked={settings.tableOrderingEnabled} onChange={(value) => updateCafe({ tableOrderingEnabled: value })} /><Toggle label="Counter pickup / takeaway" checked={settings.pickupEnabled} onChange={(value) => updateCafe({ pickupEnabled: value, takeawayEnabled: value })} /><Toggle label="Call Barista" checked={settings.callBaristaEnabled} onChange={(value) => updateCafe({ callBaristaEnabled: value })} /></div>
        {settings.tableOrderingEnabled ? <div className="grid gap-3 sm:grid-cols-2"><Input label="Table number range · from" value={settings.tableNumberFrom} onChange={(value) => updateCafe({ tableNumberFrom: value })} type="number" placeholder="1" /><Input label="Table number range · to" value={settings.tableNumberTo} onChange={(value) => updateCafe({ tableNumberTo: value })} type="number" placeholder="24" /></div> : null}<Toggle label="Shared table / split order" description="Let guests mark an order as shared and divide it at checkout." checked={settings.sharedTableEnabled} onChange={(value) => updateCafe({ sharedTableEnabled: value })} /></>}
        <div className="rounded-xl border border-stone-200 bg-stone-50 p-3"><Toggle label={copy?.statusToggleLabel ?? "Live barista status"} description="Show a live note to visitors." checked={settings.baristaStatusEnabled} onChange={(value) => updateCafe({ baristaStatusEnabled: value })} />{settings.baristaStatusEnabled ? <div className="mt-2 grid gap-2 sm:grid-cols-2"><Input label={copy?.statusLabel ?? "Status"} value={settings.baristaStatus} onChange={(value) => updateCafe({ baristaStatus: value })} placeholder={copy?.statusPlaceholder ?? "Brewing your order"} /><Input label={copy ? "Note" : "Barista note"} value={settings.baristaNote} onChange={(value) => updateCafe({ baristaNote: value })} placeholder={copy?.statusNotePlaceholder ?? "Ask us about today's roast"} /></div> : null}</div>
      </section>
      <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">Market & payment methods</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">Select the market defaults, then toggle methods and provide the supported checkout link or payment note.</p></div>
        <label className="block text-xs font-semibold text-stone-700">Region / market<select value={settings.paymentRegion} onChange={(event) => changeMarket(event.target.value as CafeMarket)} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal"><option value="GLOBAL">Global / International</option><option value="ETHIOPIA">Ethiopia</option><option value="CUSTOM">Custom</option></select></label>
        <div className="space-y-2">{settings.paymentMethods.map((method, index) => <div key={method.id} className="rounded-xl border border-stone-200 bg-stone-50 p-3"><div className="flex items-center gap-2"><input type="checkbox" aria-label={`Enable ${method.name || "custom payment method"}`} checked={method.enabled} onChange={(event) => updatePaymentMethod(index, { enabled: event.target.checked })} className="h-4 w-4 accent-stone-800" />{settings.paymentRegion === "CUSTOM" ? <input value={method.name} onChange={(event) => updatePaymentMethod(index, { name: event.target.value })} placeholder="Payment method name" className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs" /> : <span className="flex-1 text-xs font-semibold text-stone-800">{method.name}</span>}{settings.paymentRegion === "CUSTOM" ? <button type="button" aria-label="Remove custom payment method" onClick={() => updateCafe({ paymentMethods: settings.paymentMethods.filter((_, methodIndex) => methodIndex !== index) })} className="rounded-md px-2 text-sm text-rose-700">×</button> : null}</div>{method.enabled && method.id !== "counter" ? <div className="mt-2 grid gap-2 sm:grid-cols-2"><Input label="Payment link (optional)" value={method.link} onChange={(value) => updatePaymentMethod(index, { link: value })} placeholder="https://…" type="url" /><Input label="Payment note / instructions" value={method.note} onChange={(value) => updatePaymentMethod(index, { note: value })} placeholder="Account, invoice, or concierge details" /></div> : null}</div>)}</div>
        {settings.paymentRegion === "CUSTOM" ? <button type="button" onClick={() => updateCafe({ paymentMethods: [...settings.paymentMethods, { id: `custom-${Date.now()}`, name: "", enabled: true, link: "", note: "" }] })} className="rounded-lg border border-dashed border-stone-300 px-3 py-2 text-[10px] font-bold text-stone-700">＋ Add payment method</button> : null}
      </section>
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-semibold text-stone-900">Instant notifications</h3><div className="grid gap-2 sm:grid-cols-3"><Toggle label="Telegram Bot" checked={settings.telegramNotifications} onChange={(value) => updateCafe({ telegramNotifications: value })} /><Toggle label="Dashboard sound" checked={settings.dashboardSoundNotifications} onChange={(value) => updateCafe({ dashboardSoundNotifications: value })} /><Toggle label="SMS (optional)" checked={settings.smsNotifications} onChange={(value) => updateCafe({ smsNotifications: value })} /></div><p className="text-[10px] leading-4 text-stone-500">Notification preferences are saved with this menu. Provider connection settings are managed separately.</p></section>      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">{copy?.communityTitle ?? "Community & event cards"}</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">{copy?.communityNote ?? "Share tastings, workshops, live music, or local cafe events below the menu."}</p></div>{settings.communityCards.map((card, index) => <div key={index} className="grid gap-2 rounded-xl border border-stone-200 bg-stone-50 p-3 sm:grid-cols-2"><Input label="Title" value={card.title} onChange={(value) => updateCafe({ communityCards: settings.communityCards.map((row, rowIndex) => rowIndex === index ? { ...row, title: value } : row) })} placeholder={copy?.communityPlaceholder ?? "Saturday cupping"} /><Input label="Details" value={card.text} onChange={(value) => updateCafe({ communityCards: settings.communityCards.map((row, rowIndex) => rowIndex === index ? { ...row, text: value } : row) })} placeholder={copy ? "A short update for visitors" : "Join the barista team"} /><Input label="Event link" value={card.link} onChange={(value) => updateCafe({ communityCards: settings.communityCards.map((row, rowIndex) => rowIndex === index ? { ...row, link: value } : row) })} placeholder="https://…" type="url" /><button type="button" onClick={() => updateCafe({ communityCards: settings.communityCards.filter((_, rowIndex) => rowIndex !== index) })} className="self-end justify-self-start rounded-lg px-2 py-2 text-[10px] font-semibold text-rose-700">Remove card</button></div>)}{settings.communityCards.length < 10 ? <button type="button" onClick={() => updateCafe({ communityCards: [...settings.communityCards, { title: "", text: "", link: "" }] })} className="w-full rounded-xl border border-dashed border-stone-300 px-4 py-3 text-xs font-bold text-stone-700">＋ {copy ? `Add ${copy.communityTitle.toLowerCase()} card` : "Add community / event card"}</button> : null}</section>
    </div> : null}

    {activeStep === 3 ? <div className="space-y-5">
      <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-semibold text-stone-900">Final checklist</h3><div className="mt-3 grid gap-2 sm:grid-cols-2">{[
        [Boolean(form.title.trim()), copy?.checklistIdentity ?? "Cafe identity"],
        [namedItems.length > 0, `${namedItems.length} item${namedItems.length === 1 ? "" : "s"} added`],
        [Boolean(settings.hours.trim()), "Opening hours"],
        [Boolean(settings.address.trim()), "Location / directions"],
        [settings.tableOrderingEnabled || settings.pickupEnabled || settings.callBaristaEnabled, copy?.checklistService ?? "Cafe service enabled"],
        [settings.paymentMethods.some((method) => method.enabled), "At least one payment method active"],
      ].map(([ok, label]) => <div key={String(label)} className="flex items-center gap-2 rounded-lg bg-stone-50 px-3 py-2 text-[11px] text-stone-700"><span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold ${ok ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-500"}`}>{ok ? "✓" : "—"}</span>{label}</div>)}</div></section>
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">QR code identity</h3><p className="mt-1 text-[11px] text-stone-500">Style and colors use the existing QR-safe presentation settings.</p></div>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-semibold text-stone-700">QR style / frame<select value={form.profile.qrFrame} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrFrame: event.target.value as WizardForm["profile"]["qrFrame"] } })} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal"><option value="none">None</option><option value="rounded">Rounded</option><option value="square">Square</option><option value="badge">Badge</option><option value="circle">Circle</option><option value="brand">Brand frame</option></select></label><label className="block text-xs font-semibold text-stone-700">QR modules<select value={form.profile.qrDots} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrDots: event.target.value as WizardForm["profile"]["qrDots"] } })} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal"><option value="square">Square</option><option value="round">Round</option><option value="circle">Circle</option><option value="diamond">Diamond</option><option value="heart">Heart</option><option value="line">Line / Bars</option></select></label>
          <label className="flex items-center gap-2 rounded-xl border border-stone-200 p-3 text-xs font-semibold text-stone-700"><input type="color" value={form.branding.qrForeground} onChange={(event) => setFormAction({ ...form, branding: { ...form.branding, qrForeground: event.target.value.toUpperCase() } })} className="h-9 w-10 rounded border-0 bg-transparent p-0" />QR foreground color</label><label className="flex items-center gap-2 rounded-xl border border-stone-200 p-3 text-xs font-semibold text-stone-700"><input type="color" value={form.profile.qrPageBackground} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrPageBackground: event.target.value.toUpperCase() } })} className="h-9 w-10 rounded border-0 bg-transparent p-0" />QR background color</label>
          <label className="flex items-center gap-2 rounded-xl border border-stone-200 p-3 text-xs font-semibold text-stone-700"><input type="color" value={form.profile.qrEyeColor} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrEyeColor: event.target.value.toUpperCase() } })} className="h-9 w-10 rounded border-0 bg-transparent p-0" />QR eyes / frame color</label>
          <Toggle label={copy?.centerLogoLabel ?? "Center cafe logo"} checked={settings.centerLogo} onChange={(value) => { updateCafe({ centerLogo: value }); setFormAction((current) => ({ ...current, profile: { ...current.profile, qrLogoPlacement: value ? "center" : "none" } })); }} /><label className="block text-xs font-semibold text-stone-700">Badge template<select value={settings.badgeTemplate} onChange={(event) => updateCafe({ badgeTemplate: event.target.value })} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal">{copy ? <><option value="DINING">{copy.identityTitle}</option><option value="RESERVE">{copy.primaryActionLabel}</option><option value="MENU">{copy.ctaLabel ?? "View"}</option></> : <><option value="DINING">Cafe classic</option><option value="RESERVE">Order at table</option><option value="MENU">View cafe menu</option></>}<option value="BRAND">Brand name badge</option></select></label>
        </div>
        <LiveQrPreview form={form} destinationUrl={publicPath} />
        <div className="flex flex-wrap gap-2">{["SVG", "PNG", "PDF"].map((format) => <span key={format} className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-[9px] font-bold tracking-wide text-stone-600">{format} export after publish</span>)}</div>
      </section>
      <section className="rounded-2xl border border-stone-200 bg-stone-50 p-4"><h3 className="text-xs font-semibold text-stone-800">Live guest URL</h3>{publicPath ? <div className="mt-2 flex flex-wrap items-center gap-2"><code className="min-w-0 flex-1 break-all rounded-lg bg-white px-3 py-2 text-[10px] text-stone-700">{typeof window === "undefined" ? publicPath : new URL(publicPath, window.location.origin).toString()}</code><button type="button" onClick={() => void copyPublicUrl()} className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-[10px] font-bold text-stone-700">Copy URL</button></div> : <p className="mt-1 text-[10px] text-stone-500">Your short public link is assigned when you publish.</p>}{copyMessage ? <p role="status" className="mt-2 text-[10px] text-emerald-800">{copyMessage}</p> : null}</section>
    </div> : null}

    {publishProgress ? <div role="status" aria-live="polite" className="w-full rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5"><div className="flex items-center justify-between gap-3 text-[11px] font-semibold text-emerald-900"><span>{publishProgress.label}</span><span>{publishProgress.percentage}%</span></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-emerald-100"><div className="h-full rounded-full bg-emerald-500 transition-[width] duration-200 ease-out" style={{ width: `${publishProgress.percentage}%` }} /></div></div> : null}
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-4"><button type="button" onClick={() => activeStep === 0 ? onExit() : setActiveStep((step) => Math.max(0, step - 1))} className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700">{activeStep === 0 ? "Change business type" : "Back"}</button><span className="text-[9px] text-stone-400">Edits preview live as you type</span>{activeStep < 3 ? <button type="button" onClick={() => setActiveStep((step) => Math.min(3, step + 1))} className="rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-bold text-white">Continue <span aria-hidden="true">→</span></button> : <button type="button" onClick={onPublish} disabled={publishing} className="rounded-xl bg-[#1e3527] px-5 py-2.5 text-xs font-bold text-white disabled:cursor-wait disabled:opacity-50">{publishing ? "Publishing…" : copy ? copy.publishLabel : "Publish cafe QR"}</button>}</div>
  </div>;
}
