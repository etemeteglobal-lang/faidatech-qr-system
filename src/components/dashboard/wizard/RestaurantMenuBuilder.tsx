"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { normalizeVCardSocialUrl, type VCardSocialPreset, type WizardForm } from "@/components/dashboard/wizard/model";
import { restaurantBrandPresetById, restaurantBrandPresets, restaurantCategorySuggestions, restaurantPaymentPresets, restaurantSocialLabels, restaurantSocialPresets, type RestaurantMarket, type RestaurantMode, type RestaurantPaymentMethod, type RestaurantSocialPreset } from "@/components/dashboard/wizard/restaurant";
import { createUploadProgress, uploadProfileFile, type UploadProgressState } from "@/lib/profile/upload";
import UploadProgressFeedback from "@/components/dashboard/wizard/UploadProgressFeedback";
import LiveQrPreview from "@/components/dashboard/wizard/LiveQrPreview";
import VCardIcon from "@/components/qr/VCardIcon";
import { colorContrastRatio, getReadableTextColor, isScanSafeQrForeground } from "@/lib/qr/brand-presentation";

type Props = {
  form: WizardForm;
  setFormAction: Dispatch<SetStateAction<WizardForm>>;
  onPublish: () => void;
  publishing?: boolean;
  publishProgress?: { percentage: number; label: string } | null;
  onExit: () => void;
  publicPath: string;
};

const stepNames = ["Identity & dining mode", "Menu & dishes", "Reservations & payments", "Preview & publish"];
const modes: { id: RestaurantMode; title: string; note: string }[] = [
  { id: "SIGNATURE", title: "Signature / Tasting & Reservations", note: "A considered tasting menu, concierge-led bookings, and a more formal service rhythm." },
  { id: "BISTRO", title: "Bistro & Shared Dining", note: "A flexible à la carte menu with reservations and a relaxed shared-table feel." },
  { id: "COUNTER", title: "Counter & Quick Table Order", note: "Fast table ordering, simple payment choices, and walk-in-friendly service." },
];
const dietaryOptions = ["Vegetarian", "Vegan", "Gluten-Free", "Spicy", "Signature"];
const currencies = ["ETB", "USD", "EUR", "GBP", "KES"];
const restaurantSocialPlaceholders: Record<RestaurantSocialPreset, string> = {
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

function Input({ label, value, onChange, placeholder = "", type = "text" }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; type?: string }) {
  return <label className="block text-xs font-semibold text-stone-700">{label}<input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-4 focus:ring-stone-100" /></label>;
}

function Toggle({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-stone-200 bg-white p-3.5"><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-stone-800" /><span><span className="block text-xs font-semibold text-stone-800">{label}</span>{description ? <span className="mt-0.5 block text-[10px] leading-4 text-stone-500">{description}</span> : null}</span></label>;
}

function parseTags(value: string) {
  return [...new Set(value.split(",").map((tag) => tag.trim()).filter(Boolean))].slice(0, 20);
}

export default function RestaurantMenuBuilder({ form, setFormAction, onPublish, publishing, publishProgress, onExit, publicPath }: Props) {
  const [activeStep, setActiveStep] = useState(0);
  const [uploading, setUploading] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [assetNotice, setAssetNotice] = useState("");
  const [uploadProgress, setUploadProgress] = useState<UploadProgressState>();
  const [progressTarget, setProgressTarget] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const settings = form.restaurant;
  const updateRestaurant = (patch: Partial<WizardForm["restaurant"]>) => setFormAction((current) => ({ ...current, restaurant: { ...current.restaurant, ...patch } }));
  const updateItem = (index: number, patch: Partial<WizardForm["menuItems"][number]>) => setFormAction((current) => ({ ...current, menuItems: current.menuItems.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) }));

  const itemPhotos = (item: WizardForm["menuItems"][number]) => [...new Set((item.imageUrls.length ? item.imageUrls : item.imageUrl ? [item.imageUrl] : []).map((url) => url.trim()).filter(Boolean))].slice(0, 3);
  const targetKey = (target: UploadTarget) => typeof target === "string" ? target : "itemIndex" in target ? `dish-${target.itemIndex}-photo-${target.photoIndex}` : `promo-${target.promoIndex}`;
  const targetUrls = (target: UploadTarget): string[] => {
    if (target === "logo") return form.branding.logoUrl ? [form.branding.logoUrl] : [];
    if (target === "hero") return settings.heroImageUrl ? [settings.heroImageUrl] : [];
    if ("itemIndex" in target) return itemPhotos(form.menuItems[target.itemIndex] ?? emptyDish()).slice(target.photoIndex, target.photoIndex + 1);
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

  function emptyDish(): WizardForm["menuItems"][number] {
    return { name: "", category: "", categoryDescription: "", priceETB: "", currency: "ETB", description: "", imageUrl: "", imageUrls: [], isAvailable: true, dietaryTags: [] };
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
    const currentUrl = target === "logo" ? form.branding.logoUrl : target === "hero" ? settings.heroImageUrl : "itemIndex" in target ? itemPhotos(form.menuItems[target.itemIndex] ?? emptyDish())[target.photoIndex] ?? "" : settings.promoBanners[target.promoIndex]?.imageUrl ?? "";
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
        if (target === "hero") return { ...current, restaurant: { ...current.restaurant, heroImageUrl: uploaded.url } };
        if ("itemIndex" in target) return { ...current, menuItems: current.menuItems.map((item, index) => {
          if (index !== target.itemIndex) return item;
          const photos = item.imageUrls.length ? [...item.imageUrls] : item.imageUrl ? [item.imageUrl] : [];
          photos[target.photoIndex] = uploaded.url;
          return { ...item, imageUrls: photos.slice(0, 3), imageUrl: photos[0] ?? "" };
        }) };
        return { ...current, restaurant: { ...current.restaurant, promoBanners: current.restaurant.promoBanners.map((banner, index) => index === target.promoIndex ? { ...banner, imageUrl: uploaded.url } : banner) } };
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
      if (target === "hero") return { ...current, restaurant: { ...current.restaurant, heroImageUrl: "" } };
      if ("itemIndex" in target) return { ...current, menuItems: current.menuItems.map((item, index) => {
        if (index !== target.itemIndex) return item;
        const photos = item.imageUrls.length ? [...item.imageUrls] : item.imageUrl ? [item.imageUrl] : [];
        photos.splice(target.photoIndex, 1);
        return { ...item, imageUrls: photos.slice(0, 3), imageUrl: photos[0] ?? "" };
      }) };
      return { ...current, restaurant: { ...current.restaurant, promoBanners: current.restaurant.promoBanners.map((banner, index) => index === target.promoIndex ? { ...banner, imageUrl: "" } : banner) } };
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

  async function removeDish(index: number) {
    const removed = form.menuItems[index];
    setFormAction((current) => ({ ...current, menuItems: current.menuItems.filter((_, itemIndex) => itemIndex !== index) }));
    if (!removed) return;
    try {
      const retained = [form.branding.logoUrl, settings.heroImageUrl, ...form.menuItems.flatMap((item, itemIndex) => itemIndex === index ? [] : itemPhotos(item)), ...settings.promoBanners.map((banner) => banner.imageUrl)];
      const result = await requestAssetCleanup(itemPhotos(removed), retained);
      setAssetNotice(result.removed ? "Dish removed and unused dish photos deleted." : "Dish removed. Saved photo references are cleaned up when the published menu is updated.");
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "The removed dish photos could not be cleaned up.");
    }
  }

  async function removePromo(index: number) {
    const removed = settings.promoBanners[index];
    updateRestaurant({ promoBanners: settings.promoBanners.filter((_, bannerIndex) => bannerIndex !== index) });
    if (!removed?.imageUrl) return;
    try {
      const result = await requestAssetCleanup([removed.imageUrl], allDraftAssetUrls({ promoIndex: index }));
      setAssetNotice(result.removed ? "Promotion removed and its unused image deleted." : "Promotion removed. Saved image references are cleaned up when the published menu is updated.");
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "The removed promotion image could not be cleaned up.");
    }
  }

  function selectMode(mode: RestaurantMode) {
    const defaults = mode === "SIGNATURE"
      ? { reservationsEnabled: true, tableOrderingEnabled: false, hours: "Daily · 17:00–22:00" }
      : mode === "COUNTER"
        ? { reservationsEnabled: false, tableOrderingEnabled: true, hours: "Daily · 08:00–22:00" }
        : { reservationsEnabled: true, tableOrderingEnabled: true, hours: "Daily · 11:00–22:00" };
    updateRestaurant({ serviceMode: mode, ...defaults });
  }

  function addCategory(name: string) {
    if (settings.categoryOrder.includes(name)) return;
    updateRestaurant({ categoryOrder: [...settings.categoryOrder, name] });
  }

  function changeMarket(region: RestaurantMarket) {
    const methods = region === "CUSTOM"
      ? [{ id: `custom-${Date.now()}`, name: "", enabled: true, link: "", note: "" }]
      : restaurantPaymentPresets[region].map((method) => ({ ...method }));
    updateRestaurant({ paymentRegion: region, paymentMethods: methods });
  }

  function updatePaymentMethod(index: number, patch: Partial<RestaurantPaymentMethod>) {
    updateRestaurant({ paymentMethods: settings.paymentMethods.map((method, methodIndex) => methodIndex === index ? { ...method, ...patch } : method) });
  }

  const activeBrandPreset = restaurantBrandPresetById(settings.brandPresetId ?? "");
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
    const preset = restaurantBrandPresetById(presetId);
    if (!preset) return;
    setFormAction((current) => ({
      ...current,
      branding: { ...current.branding, accentColor: preset.primary.toUpperCase(), ...(isScanSafeQrForeground(preset.primary) ? { qrForeground: preset.primary.toUpperCase() } : {}) },
      profile: { ...current.profile, ...(isScanSafeQrForeground(preset.primary) ? { qrEyeColor: preset.primary.toUpperCase() } : {}), qrPageBackground: "#FFFFFF" },
      restaurant: { ...current.restaurant, brandPresetId: preset.id, brandPrimaryColor: preset.primary.toUpperCase(), brandAccentColor: preset.accent.toUpperCase(), brandSurfaceColor: preset.surface.toUpperCase(), brandTextColor: getReadableTextColor(preset.surface) },
    }));
  }

  function applyBrandColor(field: "brandPrimaryColor" | "brandAccentColor" | "brandSurfaceColor", value: string) {
    const next = value.toUpperCase();
    setFormAction((current) => {
      const restaurant = { ...current.restaurant, [field]: next, brandPresetId: "custom" as const };
      if (field === "brandPrimaryColor") {
        return { ...current, branding: { ...current.branding, accentColor: next, ...(isScanSafeQrForeground(next) ? { qrForeground: next } : {}) }, profile: { ...current.profile, ...(isScanSafeQrForeground(next) ? { qrEyeColor: next } : {}) }, restaurant };
      }
      return { ...current, restaurant };
    });
  }

  function setSocialMainPage(preset: RestaurantSocialPreset, visible: boolean) {
    updateRestaurant({ socialMainPage: { ...(settings.socialMainPage ?? {}), [preset]: visible } });
  }

  function setSocialProfile(preset: RestaurantSocialPreset, value: string) {
    updateRestaurant({ socialProfiles: { ...(settings.socialProfiles ?? {}), [preset]: value } });
  }

  const customSocialLinks = settings.customSocialLinks ?? settings.socialLinks;
  function updateCustomSocialLinks(rows: { platform: string; label: string; url: string }[]) {
    updateRestaurant({ customSocialLinks: rows, socialLinks: [] });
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
      <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500">Restaurant & Dining · Step {activeStep + 1} of 4</p><h2 className="mt-1 text-lg font-semibold tracking-tight text-stone-900">{stepNames[activeStep]}</h2></div><span className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-stone-600">{activeStep + 1}/4</span></div>
      <div className="mt-4 flex gap-1.5" aria-hidden="true">{stepNames.map((name, index) => <span key={name} className={`h-1.5 flex-1 rounded-full ${index <= activeStep ? "bg-stone-800" : "bg-stone-200"}`} />)}</div>
    </div>

    {activeStep === 0 ? <div className="space-y-5">
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
        <div><h3 className="text-sm font-semibold text-stone-900">Restaurant identity</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">Set the first impression your guests see when they scan the table QR.</p></div>
        <div className="grid gap-3 sm:grid-cols-2"><Input label="Restaurant name" value={form.title} onChange={(value) => setFormAction({ ...form, title: value, branding: { ...form.branding, brandName: form.branding.brandName || value } })} placeholder="Atelier Restaurant" /><Input label="Tagline / signature" value={settings.tagline} onChange={(value) => updateRestaurant({ tagline: value })} placeholder="Seasonal ingredients, thoughtfully served" /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3"><p className="text-xs font-semibold text-stone-700">Brand logo</p><div className="mt-2 flex items-center gap-3">{form.branding.logoUrl ? <img src={form.branding.logoUrl} alt="Restaurant logo preview" className="h-12 w-12 rounded-xl bg-white object-contain p-1" /> : <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-xs font-bold text-stone-400">LOGO</span>}<label className="cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-2 text-[10px] font-bold text-stone-700">{uploading === "logo" ? "Uploading…" : form.branding.logoUrl ? "Replace logo" : "Upload logo"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={Boolean(uploading)} onChange={(event) => { void uploadImage(event.currentTarget.files?.[0], "logo"); event.currentTarget.value = ""; }} /></label></div>{progressFor("logo")}{assetActions("logo", form.branding.logoUrl)}</div>
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3"><p className="text-xs font-semibold text-stone-700">Hero cover</p>{settings.heroImageUrl ? <img src={settings.heroImageUrl} alt="Restaurant hero preview" className="mt-2 h-12 w-full rounded-lg object-cover" /> : <div className="mt-2 grid h-12 place-items-center rounded-lg bg-stone-200 text-[10px] text-stone-500">Wide dining room or signature dish photo</div>}<label className="mt-2 inline-flex cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-2 text-[10px] font-bold text-stone-700">{uploading === "hero" ? "Uploading…" : settings.heroImageUrl ? "Replace cover" : "Upload cover"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={Boolean(uploading)} onChange={(event) => { void uploadImage(event.currentTarget.files?.[0], "hero"); event.currentTarget.value = ""; }} /></label>{progressFor("hero")}{assetActions("hero", settings.heroImageUrl)}</div>
        </div>
        {uploadError ? <p role="alert" className="text-xs text-rose-700">{uploadError}</p> : null}{assetNotice ? <p role="status" className="text-xs text-stone-600">{assetNotice}</p> : null}
        <div className="grid gap-3 sm:grid-cols-2"><Input label="Cuisine tags · comma separated" value={settings.cuisineTags.join(", ")} onChange={(value) => updateRestaurant({ cuisineTags: parseTags(value) })} placeholder="Modern Ethiopian, Seasonal" /><Input label="Dining style tags · comma separated" value={settings.styleTags.join(", ")} onChange={(value) => updateRestaurant({ styleTags: parseTags(value) })} placeholder="Chef-led, Candlelit, Shared plates" /></div>
      </section>
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5" aria-labelledby="restaurant-brand-identity-title">
        <div><h3 id="restaurant-brand-identity-title" className="text-sm font-semibold text-stone-900">Restaurant brand identity</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">Choose a curated identity for your dining style, or fine-tune the primary and accent colors. The choice updates the live preview, the public restaurant view, and the QR colors immediately.</p></div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Restaurant brand identity presets">
          {restaurantBrandPresets.map((preset) => {
            const selected = (settings.brandPresetId ?? "") === preset.id;
            return <button key={preset.id} type="button" role="radio" aria-checked={selected} onClick={() => applyBrandPreset(preset.id)} className={`rounded-xl border p-3 text-left transition ${selected ? "border-stone-800 bg-stone-50 ring-1 ring-stone-800" : "border-stone-200 bg-white hover:bg-stone-50"}`}>
              <span className="flex items-center gap-2">
                <span className="flex -space-x-1.5" aria-hidden="true">
                  <span className="h-6 w-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: preset.primary }} />
                  <span className="h-6 w-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: preset.accent }} />
                  <span className="h-6 w-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: preset.surface }} />
                </span>
                <span className="min-w-0"><span className="block truncate text-xs font-semibold text-stone-900">{preset.name}</span></span>
                {selected ? <span className="ml-auto grid h-5 w-5 shrink-0 place-items-center rounded-full bg-stone-800 text-[10px] font-bold text-white" aria-hidden="true">✓</span> : null}
              </span>
              <span className="mt-1.5 block text-[10px] leading-4 text-stone-500">{preset.note}</span>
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
            <input type="color" aria-label="Preferred text ink color" value={brandInk} onChange={(event) => updateRestaurant({ brandTextColor: event.target.value.toUpperCase(), brandPresetId: "custom" })} className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
            <span><span className="block">Text ink</span><span className="mt-0.5 block font-mono text-[11px] text-stone-500">{brandInk}</span></span>
          </label>
        </div>
        <p className="text-[10px] leading-4 text-stone-500">Current identity: <strong className="text-stone-700">{activeBrandPreset ? activeBrandPreset.name : "Custom colors"}</strong>. Text ink is automatically replaced with a high-contrast fallback on any brand color where it would be hard to read. Primary color updates QR ink and eye color only when scan-safe.</p>
        <div className="flex items-center gap-3 rounded-xl border border-stone-200 p-3" style={{ backgroundColor: brandSurface }}>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-black" style={{ backgroundColor: brandPrimary, color: safeInk(brandInk, brandPrimary) }}>{(form.title.trim().slice(0, 1) || "R").toUpperCase()}</span>
          <span className="min-w-0"><span className="block truncate text-sm font-semibold" style={{ color: safeInk(brandInk, brandSurface) }}>{form.title.trim() || "Your restaurant"}</span><span className="mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold" style={{ backgroundColor: brandAccent, color: safeInk(brandInk, brandAccent) }}>Reserve Table</span></span>
        </div>
      </section>
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">Service mode preset</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">Choose the closest service style; you can adjust the defaults below.</p></div><div className="grid gap-2">{modes.map((mode) => <button key={mode.id} type="button" onClick={() => selectMode(mode.id)} aria-pressed={settings.serviceMode === mode.id} className={`rounded-xl border p-3 text-left transition ${settings.serviceMode === mode.id ? "border-stone-800 bg-stone-100 ring-1 ring-stone-800" : "border-stone-200 bg-white hover:bg-stone-50"}`}><span className="block text-xs font-semibold text-stone-900">{mode.title}</span><span className="mt-1 block text-[10px] leading-4 text-stone-500">{mode.note}</span></button>)}</div></section>
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-semibold text-stone-900">Hours, location & contact</h3><div className="grid gap-3 sm:grid-cols-2"><Input label="Operating hours" value={settings.hours} onChange={(value) => updateRestaurant({ hours: value })} placeholder="Mon–Sun · 11:00–22:00" /><Input label="Table count" value={settings.tableCount} onChange={(value) => updateRestaurant({ tableCount: value })} type="number" placeholder="24" /><Input label="Address / location" value={settings.address} onChange={(value) => updateRestaurant({ address: value })} placeholder="Bole, Addis Ababa" /><Input label="Dress code / guest note" value={settings.dressCodeNote} onChange={(value) => updateRestaurant({ dressCodeNote: value })} placeholder="Smart casual · please arrive on time" /><Input label="Contact phone" value={settings.contactPhone} onChange={(value) => updateRestaurant({ contactPhone: value })} placeholder="+251…" type="tel" /><Input label="Contact email" value={settings.contactEmail} onChange={(value) => updateRestaurant({ contactEmail: value })} placeholder="hello@restaurant.com" type="email" /></div><Toggle label="Currently open" description="Shows an open or closed status in the guest preview." checked={settings.isOpen} onChange={(value) => updateRestaurant({ isOpen: value })} />
        <div className="space-y-3 rounded-2xl border border-stone-200 p-4">
          <div><h4 className="text-xs font-semibold text-stone-700">Social & messaging profiles</h4><p className="mt-0.5 text-[11px] leading-5 text-stone-500">Enter a username or handle; profile links are built automatically. Paste a full profile URL when you prefer.</p></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {restaurantSocialPresets.map((platform) => {
              const value = settings.socialProfiles?.[platform] ?? "";
              const builtUrl = value.trim() ? normalizeVCardSocialUrl(platform as VCardSocialPreset, value) : "";
              return <div key={platform} className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs font-semibold text-stone-700">
                <label className="block">
                <span className="flex items-center gap-2"><VCardIcon name={platform} size={17} />{restaurantSocialLabels[platform]}</span>
                <input type="text" dir="auto" value={value} onChange={(event) => setSocialProfile(platform, event.target.value)} placeholder={restaurantSocialPlaceholders[platform]} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-4 focus:ring-stone-100" />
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
    </div> : null}

    {activeStep === 1 ? <div className="space-y-5">
      <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-sm font-semibold text-stone-900">Menu categories</h3><p className="mt-1 text-[11px] text-stone-500">Edit the category names and move them into the order guests will browse.</p></div><span className="text-[10px] text-stone-400">Drag-free ↑ ↓ ordering</span></div>
        <div className="mt-3 space-y-2">{categories.map((category, index) => <div key={`${category}-${index}`} className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 p-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white text-[10px] font-bold text-stone-500">{index + 1}</span><input aria-label={`Menu category ${index + 1}`} value={category} onChange={(event) => { const next = [...categories]; next[index] = event.target.value; const renamed = event.target.value; setFormAction((current) => ({ ...current, restaurant: { ...current.restaurant, categoryOrder: next }, menuItems: current.menuItems.map((item) => item.category === category ? { ...item, category: renamed } : item) })); }} className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs" /><button type="button" aria-label={`Move ${category} up`} disabled={index === 0} onClick={() => { const next = [...categories]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; updateRestaurant({ categoryOrder: next }); }} className="rounded-md border bg-white px-2 py-1 text-xs disabled:opacity-30">↑</button><button type="button" aria-label={`Move ${category} down`} disabled={index === categories.length - 1} onClick={() => { const next = [...categories]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; updateRestaurant({ categoryOrder: next }); }} className="rounded-md border bg-white px-2 py-1 text-xs disabled:opacity-30">↓</button><button type="button" aria-label={`Remove ${category}`} onClick={() => { const fallback = categories.find((name) => name !== category) || "Mains"; updateRestaurant({ categoryOrder: categories.filter((name) => name !== category) }); setFormAction((current) => ({ ...current, menuItems: current.menuItems.map((item) => item.category === category ? { ...item, category: fallback } : item) })); }} className="rounded-md px-2 py-1 text-sm text-stone-400 hover:bg-rose-50 hover:text-rose-700">×</button></div>)}</div>
        <div className="mt-3 flex flex-wrap gap-1.5">{restaurantCategorySuggestions.filter((suggestion) => !categories.includes(suggestion)).map((suggestion) => <button key={suggestion} type="button" onClick={() => addCategory(suggestion)} className="rounded-full border border-stone-200 bg-white px-2.5 py-1.5 text-[9px] font-semibold text-stone-600 hover:bg-stone-50">＋ {suggestion}</button>)}<button type="button" onClick={() => addCategory(`New category ${categories.length + 1}`)} className="rounded-full border border-dashed border-stone-300 px-2.5 py-1.5 text-[9px] font-semibold text-stone-600">＋ Custom category</button></div>
      </section>
      <section className="space-y-3">{form.menuItems.map((item, index) => <article key={index} className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div className="mb-3 flex items-center justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-stone-400">DISH {String(index + 1).padStart(2, "0")}</p><h3 className="mt-0.5 text-sm font-semibold text-stone-900">{item.name || "New dish"}</h3></div><button type="button" onClick={() => void removeDish(index)} className="rounded-lg px-2 py-1 text-xs font-semibold text-rose-700">Remove dish & clean up</button></div>
        <div className="grid gap-3 sm:grid-cols-2"><Input label="Dish name" value={item.name} onChange={(value) => updateItem(index, { name: value })} placeholder="Wild mushroom risotto" /><label className="block text-xs font-semibold text-stone-700">Category<select value={item.category} onChange={(event) => { const category = event.target.value; updateItem(index, { category, categoryDescription: item.categoryDescription }); if (category && !categories.includes(category)) addCategory(category); }} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal text-stone-900">{categories.map((category) => <option key={category} value={category}>{category}</option>)}{item.category && !categories.includes(item.category) ? <option value={item.category}>{item.category}</option> : null}</select></label></div>
        <label className="mt-3 block text-xs font-semibold text-stone-700">Description · 1–2 lines<textarea value={item.description} onChange={(event) => updateItem(index, { description: event.target.value })} rows={2} maxLength={240} placeholder="A short, vivid description of the dish and its ingredients." className="mt-1.5 w-full resize-y rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal text-stone-900 outline-none focus:border-stone-500 focus:ring-4 focus:ring-stone-100" /></label>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_110px]"><Input label="Price" value={item.priceETB} onChange={(value) => updateItem(index, { priceETB: value })} placeholder="850" type="number" /><label className="block text-xs font-semibold text-stone-700">Currency<select value={item.currency || "ETB"} onChange={(event) => updateItem(index, { currency: event.target.value })} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal">{currencies.map((currency) => <option key={currency} value={currency}>{currency}</option>)}</select></label></div>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-start"><div><p className="text-xs font-semibold text-stone-700">Dish photos · up to 3</p><div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">{itemPhotos(item).map((url, photoIndex) => { const target = { itemIndex: index, photoIndex }; const key = targetKey(target); return <div key={`${url}-${photoIndex}`} className="rounded-xl border border-stone-200 bg-stone-50 p-2"><img src={url} alt={`${item.name || "Dish"} photo ${photoIndex + 1} preview`} className="h-24 w-full rounded-lg object-cover" /><label className="mt-2 inline-flex cursor-pointer rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-[10px] font-bold text-stone-700">{uploading === key ? "Uploading…" : "Replace photo"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={Boolean(uploading)} onChange={(event) => { void uploadImage(event.currentTarget.files?.[0], target); event.currentTarget.value = ""; }} /></label>{progressFor(key)}{assetActions(target, url)}</div>; })}</div>{itemPhotos(item).length < 3 ? <label className="mt-2 inline-flex cursor-pointer rounded-lg border border-dashed border-stone-300 bg-white px-3 py-2 text-[10px] font-bold text-stone-700">＋ Add photo ({itemPhotos(item).length}/3)<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={Boolean(uploading)} onChange={(event) => { void uploadImage(event.currentTarget.files?.[0], { itemIndex: index, photoIndex: itemPhotos(item).length }); event.currentTarget.value = ""; }} /></label> : <p className="mt-2 text-[10px] text-stone-500">Three photos added; remove or replace one to change the gallery.</p>}{progressFor(`dish-${index}-photo-${itemPhotos(item).length}`)}</div><Toggle label="Available to guests" checked={item.isAvailable} onChange={(value) => updateItem(index, { isAvailable: value })} /></div>
        <div className="mt-3"><p className="text-xs font-semibold text-stone-700">Dietary & allergen tags</p><div className="mt-2 flex flex-wrap gap-1.5">{dietaryOptions.map((tag) => { const selected = item.dietaryTags.includes(tag); return <button key={tag} type="button" aria-pressed={selected} onClick={() => updateItem(index, { dietaryTags: selected ? item.dietaryTags.filter((entry) => entry !== tag) : [...item.dietaryTags, tag] })} className={`rounded-full border px-2.5 py-1.5 text-[9px] font-semibold ${selected ? "border-stone-700 bg-stone-800 text-white" : "border-stone-200 bg-white text-stone-600"}`}>{tag}</button>; })}</div></div>
      </article>)}
        <button type="button" onClick={() => setFormAction((current) => ({ ...current, menuItems: [...current.menuItems, { ...emptyDish(), category: categories[0] || "Mains" }] }))} className="w-full rounded-xl border border-dashed border-stone-300 bg-white px-4 py-3 text-xs font-bold text-stone-700 hover:bg-stone-50">＋ Add dish</button>
        <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">Optional promo / ad strip</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">Filled promotions cycle below the public menu. Empty banners stay hidden from guests; up to 10 slides are supported.</p></div>
          {settings.promoBanners.map((banner, index) => { const target = { promoIndex: index }; return <article key={index} className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-3"><div className="flex items-center justify-between gap-2"><p className="text-[10px] font-bold uppercase tracking-wide text-stone-500">PROMOTION {String(index + 1).padStart(2, "0")}</p><button type="button" onClick={() => void removePromo(index)} className="rounded-lg px-2 py-1 text-[10px] font-semibold text-rose-700">Remove & clean up</button></div><Input label="Headline" value={banner.title} onChange={(value) => updateRestaurant({ promoBanners: settings.promoBanners.map((row, rowIndex) => rowIndex === index ? { ...row, title: value } : row) })} placeholder="Weekend brunch · 15% off" /><label className="block text-xs font-semibold text-stone-700">Details<textarea value={banner.text} onChange={(event) => updateRestaurant({ promoBanners: settings.promoBanners.map((row, rowIndex) => rowIndex === index ? { ...row, text: event.target.value } : row) })} rows={2} maxLength={400} placeholder="A short offer or announcement" className="mt-1.5 w-full resize-y rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal text-stone-900" /></label><Input label="Destination link (optional)" value={banner.link} onChange={(value) => updateRestaurant({ promoBanners: settings.promoBanners.map((row, rowIndex) => rowIndex === index ? { ...row, link: value } : row) })} placeholder="https://…" type="url" /><div className="flex flex-wrap items-center gap-3">{banner.imageUrl ? <img src={banner.imageUrl} alt="Promotion preview" className="h-20 w-28 rounded-xl object-cover" /> : null}<label className="inline-flex cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-2 text-[10px] font-bold text-stone-700">{uploading === targetKey(target) ? "Uploading…" : banner.imageUrl ? "Replace image" : "Upload image"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={Boolean(uploading)} onChange={(event) => { void uploadImage(event.currentTarget.files?.[0], target); event.currentTarget.value = ""; }} /></label>{assetActions(target, banner.imageUrl)}{progressFor(targetKey(target))}</div></article>; })}
          {settings.promoBanners.length < 10 ? <button type="button" onClick={() => updateRestaurant({ promoBanners: [...settings.promoBanners, { title: "", text: "", imageUrl: "", link: "" }] })} className="w-full rounded-xl border border-dashed border-stone-300 px-4 py-3 text-xs font-bold text-stone-700">＋ Add promotion</button> : null}
        </section>
        {uploadError ? <p role="alert" className="text-xs text-rose-700">{uploadError}</p> : null}{assetNotice ? <p role="status" className="text-xs text-stone-600">{assetNotice}</p> : null}
      </section>
    </div> : null}

    {activeStep === 2 ? <div className="space-y-5">
      <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">Reservations & table ordering</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">Configure guest actions shown on the dining page.</p></div>
        <Toggle label="Enable table reservations" description="Show a Reserve Table action with your booking link or concierge phone." checked={settings.reservationsEnabled} onChange={(value) => updateRestaurant({ reservationsEnabled: value })} />
        {settings.reservationsEnabled ? <div className="grid gap-3 sm:grid-cols-2"><Input label="Reservation URL / booking link" value={settings.reservationUrl} onChange={(value) => updateRestaurant({ reservationUrl: value })} placeholder="https://…" type="url" /><Input label="Concierge phone" value={settings.conciergePhone} onChange={(value) => updateRestaurant({ conciergePhone: value })} placeholder="+251…" type="tel" /><div className="sm:col-span-2"><Input label="Pre-booking / dress code note" value={settings.reservationNote} onChange={(value) => updateRestaurant({ reservationNote: value })} placeholder="Please book 24 hours ahead; smart casual." /></div></div> : null}
        <Toggle label="Enable Table Ordering & Pay Now" description="Show dish add buttons, table number, cart sheet, and active payment options." checked={settings.tableOrderingEnabled} onChange={(value) => updateRestaurant({ tableOrderingEnabled: value })} />
        {settings.tableOrderingEnabled ? <div className="grid gap-3 sm:grid-cols-2"><Input label="Table number range · from" value={settings.tableNumberFrom} onChange={(value) => updateRestaurant({ tableNumberFrom: value })} type="number" placeholder="1" /><Input label="Table number range · to" value={settings.tableNumberTo} onChange={(value) => updateRestaurant({ tableNumberTo: value })} type="number" placeholder="24" /></div> : null}
      </section>
      <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">Market & payment methods</h3><p className="mt-1 text-[11px] leading-5 text-stone-500">Select the market defaults, then toggle methods and provide the supported checkout link or payment note.</p></div>
        <label className="block text-xs font-semibold text-stone-700">Region / market<select value={settings.paymentRegion} onChange={(event) => changeMarket(event.target.value as RestaurantMarket)} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal"><option value="GLOBAL">Global / International</option><option value="ETHIOPIA">Ethiopia</option><option value="CUSTOM">Custom</option></select></label>
        <div className="space-y-2">{settings.paymentMethods.map((method, index) => <div key={method.id} className="rounded-xl border border-stone-200 bg-stone-50 p-3"><div className="flex items-center gap-2"><input type="checkbox" aria-label={`Enable ${method.name || "custom payment method"}`} checked={method.enabled} onChange={(event) => updatePaymentMethod(index, { enabled: event.target.checked })} className="h-4 w-4 accent-stone-800" />{settings.paymentRegion === "CUSTOM" ? <input value={method.name} onChange={(event) => updatePaymentMethod(index, { name: event.target.value })} placeholder="Payment method name" className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs" /> : <span className="flex-1 text-xs font-semibold text-stone-800">{method.name}</span>}{settings.paymentRegion === "CUSTOM" ? <button type="button" aria-label="Remove custom payment method" onClick={() => updateRestaurant({ paymentMethods: settings.paymentMethods.filter((_, methodIndex) => methodIndex !== index) })} className="rounded-md px-2 text-sm text-rose-700">×</button> : null}</div>{method.enabled && method.id !== "counter" ? <div className="mt-2 grid gap-2 sm:grid-cols-2"><Input label="Payment link (optional)" value={method.link} onChange={(value) => updatePaymentMethod(index, { link: value })} placeholder="https://…" type="url" /><Input label="Payment note / instructions" value={method.note} onChange={(value) => updatePaymentMethod(index, { note: value })} placeholder="Account, invoice, or concierge details" /></div> : null}</div>)}</div>
        {settings.paymentRegion === "CUSTOM" ? <button type="button" onClick={() => updateRestaurant({ paymentMethods: [...settings.paymentMethods, { id: `custom-${Date.now()}`, name: "", enabled: true, link: "", note: "" }] })} className="rounded-lg border border-dashed border-stone-300 px-3 py-2 text-[10px] font-bold text-stone-700">＋ Add payment method</button> : null}
      </section>
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-semibold text-stone-900">Instant notifications</h3><div className="grid gap-2 sm:grid-cols-3"><Toggle label="Telegram Bot" checked={settings.telegramNotifications} onChange={(value) => updateRestaurant({ telegramNotifications: value })} /><Toggle label="Dashboard sound" checked={settings.dashboardSoundNotifications} onChange={(value) => updateRestaurant({ dashboardSoundNotifications: value })} /><Toggle label="SMS (optional)" checked={settings.smsNotifications} onChange={(value) => updateRestaurant({ smsNotifications: value })} /></div><p className="text-[10px] leading-4 text-stone-500">Notification preferences are saved with this menu. Provider connection settings are managed separately.</p></section>
    </div> : null}

    {activeStep === 3 ? <div className="space-y-5">
      <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-semibold text-stone-900">Final checklist</h3><div className="mt-3 grid gap-2 sm:grid-cols-2">{[
        [Boolean(form.title.trim()), "Restaurant identity"],
        [namedItems.length > 0, `${namedItems.length} dish${namedItems.length === 1 ? "" : "es"} added`],
        [Boolean(settings.hours.trim()), "Opening hours"],
        [Boolean(settings.address.trim()), "Location / directions"],
        [settings.reservationsEnabled || settings.tableOrderingEnabled, "Guest action enabled"],
        [settings.paymentMethods.some((method) => method.enabled), "At least one payment method active"],
      ].map(([ok, label]) => <div key={String(label)} className="flex items-center gap-2 rounded-lg bg-stone-50 px-3 py-2 text-[11px] text-stone-700"><span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold ${ok ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-500"}`}>{ok ? "✓" : "—"}</span>{label}</div>)}</div></section>
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"><div><h3 className="text-sm font-semibold text-stone-900">QR code identity</h3><p className="mt-1 text-[11px] text-stone-500">Style and colors use the existing QR-safe presentation settings.</p></div>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-semibold text-stone-700">QR style / frame<select value={form.profile.qrFrame} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrFrame: event.target.value as WizardForm["profile"]["qrFrame"] } })} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal"><option value="none">None</option><option value="rounded">Rounded</option><option value="square">Square</option><option value="badge">Badge</option><option value="circle">Circle</option><option value="brand">Brand frame</option></select></label><label className="block text-xs font-semibold text-stone-700">QR modules<select value={form.profile.qrDots} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrDots: event.target.value as WizardForm["profile"]["qrDots"] } })} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal"><option value="square">Square</option><option value="round">Round</option><option value="circle">Circle</option><option value="diamond">Diamond</option><option value="heart">Heart</option><option value="line">Line / Bars</option></select></label>
          <label className="flex items-center gap-2 rounded-xl border border-stone-200 p-3 text-xs font-semibold text-stone-700"><input type="color" value={form.branding.qrForeground} onChange={(event) => setFormAction({ ...form, branding: { ...form.branding, qrForeground: event.target.value.toUpperCase() } })} className="h-9 w-10 rounded border-0 bg-transparent p-0" />QR foreground color</label><label className="flex items-center gap-2 rounded-xl border border-stone-200 p-3 text-xs font-semibold text-stone-700"><input type="color" value={form.profile.qrPageBackground} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrPageBackground: event.target.value.toUpperCase() } })} className="h-9 w-10 rounded border-0 bg-transparent p-0" />QR background color</label>
          <label className="flex items-center gap-2 rounded-xl border border-stone-200 p-3 text-xs font-semibold text-stone-700"><input type="color" value={form.profile.qrEyeColor} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrEyeColor: event.target.value.toUpperCase() } })} className="h-9 w-10 rounded border-0 bg-transparent p-0" />QR eyes / frame color</label>
          <Toggle label="Center restaurant logo" checked={settings.centerLogo} onChange={(value) => { updateRestaurant({ centerLogo: value }); setFormAction((current) => ({ ...current, profile: { ...current.profile, qrLogoPlacement: value ? "center" : "none" } })); }} /><label className="block text-xs font-semibold text-stone-700">Badge template<select value={settings.badgeTemplate} onChange={(event) => updateRestaurant({ badgeTemplate: event.target.value })} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal"><option value="DINING">Dining classic</option><option value="RESERVE">Reserve table</option><option value="MENU">View menu</option><option value="BRAND">Brand name badge</option></select></label>
        </div>
        <LiveQrPreview form={form} destinationUrl={publicPath} />
        <div className="flex flex-wrap gap-2">{["SVG", "PNG", "PDF"].map((format) => <span key={format} className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-[9px] font-bold tracking-wide text-stone-600">{format} export after publish</span>)}</div>
      </section>
      <section className="rounded-2xl border border-stone-200 bg-stone-50 p-4"><h3 className="text-xs font-semibold text-stone-800">Live guest URL</h3>{publicPath ? <div className="mt-2 flex flex-wrap items-center gap-2"><code className="min-w-0 flex-1 break-all rounded-lg bg-white px-3 py-2 text-[10px] text-stone-700">{typeof window === "undefined" ? publicPath : new URL(publicPath, window.location.origin).toString()}</code><button type="button" onClick={() => void copyPublicUrl()} className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-[10px] font-bold text-stone-700">Copy URL</button></div> : <p className="mt-1 text-[10px] text-stone-500">Your short public link is assigned when you publish.</p>}{copyMessage ? <p role="status" className="mt-2 text-[10px] text-emerald-800">{copyMessage}</p> : null}</section>
    </div> : null}

    {publishProgress ? <div role="status" aria-live="polite" className="w-full rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5"><div className="flex items-center justify-between gap-3 text-[11px] font-semibold text-emerald-900"><span>{publishProgress.label}</span><span>{publishProgress.percentage}%</span></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-emerald-100"><div className="h-full rounded-full bg-emerald-500 transition-[width] duration-200 ease-out" style={{ width: `${publishProgress.percentage}%` }} /></div></div> : null}
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-4"><button type="button" onClick={() => activeStep === 0 ? onExit() : setActiveStep((step) => Math.max(0, step - 1))} className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700">{activeStep === 0 ? "Change business type" : "Back"}</button><span className="text-[9px] text-stone-400">Edits preview live as you type</span>{activeStep < 3 ? <button type="button" onClick={() => setActiveStep((step) => Math.min(3, step + 1))} className="rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-bold text-white">Continue <span aria-hidden="true">→</span></button> : <button type="button" onClick={onPublish} disabled={publishing} className="rounded-xl bg-[#1e3527] px-5 py-2.5 text-xs font-bold text-white">Publish dining QR</button>}</div>
  </div>;
}
