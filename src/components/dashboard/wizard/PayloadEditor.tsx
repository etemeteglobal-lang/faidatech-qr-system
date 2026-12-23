"use client";

import { useEffect, useState } from "react";
import { vCardSocialLabels, vCardSocialPresets, type WizardForm, type WizardPurpose } from "@/components/dashboard/wizard/model";
import { useI18n } from "@/i18n/LocaleProvider";
import type { MessageKey } from "@/i18n/messages";
import { supportedLanguages } from "@/components/dashboard/wizard/model";
import SectorProfileEditor from "@/components/dashboard/wizard/SectorProfileEditor";
import VCardIcon from "@/components/qr/VCardIcon";
import { uploadMultipartFile } from "@/lib/profile/upload";
import type { ApiErrorEnvelope } from "@/lib/qr/client-types";

type VCardAssetUploadResponse = ApiErrorEnvelope & { data?: { url?: string } };

const copyKeys: Record<string, MessageKey> = {
  "Landing-page content": "field.landingContent",
  "Create a flexible mobile destination with a title, story, and optional call to action.": "field.landingContentNote",
  "Hero image URL": "field.heroImageUrl",
  "Short summary": "field.shortSummary",
  "Page body": "field.pageBody",
  "Button label": "field.buttonLabel",
  "Button URL": "field.buttonUrl",
  "A concise introduction": "placeholder.conciseIntroduction",
  "Write the visitor-facing content…": "placeholder.landingBody",
  "Learn more": "placeholder.learnMore",
  "Contact details": "field.contactDetails",
  "Build a contact card visitors can save to their phone.": "field.contactNote",
  "First name": "field.firstName",
  "Last name": "field.lastName",
  "Phone": "field.phone",
  "Email": "field.email",
  "Organization": "field.organization",
  "Title": "field.jobTitle",
  "Company or organization": "placeholder.organization",
  "Role or profession": "placeholder.role",
  "Address": "field.address",
  "Optional contact address": "placeholder.contactAddress",
  "Social links": "field.socialLinks",
  "Add profile URLs visitors can open from your contact card.": "field.socialLinksNote",
  "Add link": "field.addLink",
  "Platform": "field.socialPlatform",
  "Label": "field.socialLinkLabel",
  "Social platform": "field.socialPlatform",
  "Social link label": "field.socialLinkLabel",
  "Social profile URL": "field.socialProfileUrl",
  "Remove social link": "field.removeSocialLink",
  "Social": "placeholder.social",
  "Profile": "placeholder.profile",
  "Menu items": "field.menuItems",
  "Items with the same category name appear together in the visitor menu.": "field.menuItemsNote",
  "Item name": "field.itemName",
  "Category": "field.category",
  "Category description": "field.categoryDescription",
  "Price (ETB)": "field.priceETB",
  "Description": "field.description",
  "Item image URL": "field.itemImageUrl",
  "Available to order": "field.availableToOrder",
  "Remove menu item": "field.removeMenuItem",
  "Add another item": "field.addAnotherItem",
  "Special coffee": "placeholder.menuItem",
  "Coffee": "placeholder.menuCategory",
  "Optional category note": "placeholder.categoryNote",
  "Roasted locally": "placeholder.itemDescription",
  "Telebirr checkout metadata": "field.telebirrMetadata",
  "Optional. Adds a checkout button to the public menu when a URL is supplied.": "field.telebirrMetadataNote",
  "Merchant name": "field.merchantName",
  "Merchant code": "field.merchantCode",
  "Merchant or restaurant": "placeholder.merchant",
  "Optional code": "placeholder.optionalCode",
  "Checkout URL": "field.checkoutUrl",
  "Additional Telebirr metadata": "field.additionalMetadata",
  "Optional provider metadata stored alongside the checkout link.": "field.additionalMetadataNote",
  "Audio & place details": "field.audioPlaceDetails",
  "Add one or more audio links, the location coordinates, transcripts, and heritage media.": "field.guideSummaryNote",
  "Guide summary": "field.guideSummary",
  "A short introduction for visitors": "placeholder.conciseIntroduction",
  "Latitude": "field.latitude",
  "Longitude": "field.longitude",
  "Altitude (meters)": "field.altitude",
  "Optional": "common.optional",
  "Transcript text editor": "field.transcriptEditor",
  "Optional text shown under the audio player for each selected language.": "field.transcriptNote",
  "Historical media": "field.historicalMedia",
  "Add archive images, audio, video, or documents.": "field.mediaArchiveNote",
  "Add media": "field.addMedia",
  "Remove historical media": "field.removeHistoricalMedia",
  "Media type": "field.mediaType",
  "Image": "field.mediaTypeImage",
  "Video": "field.mediaTypeVideo",
  "Audio": "field.mediaTypeAudio",
  "Document": "field.mediaTypeDocument",
  "Media title": "field.mediaTitle",
  "Archive item": "placeholder.archiveItem",
  "Media URL": "field.mediaUrl",
  "Asset ID": "field.assetId",
  "Caption": "field.caption",
  "Optional visitor context": "placeholder.mediaCaption",
  "Hosted document": "field.hostedDocument",
  "The short code redirects visitors to this PDF while its hosted file metadata remains editable.": "field.hostedDocumentNote",
  "PDF URL": "field.pdfUrl",
  "File name": "field.fileName",
  "Hosted asset ID": "field.hostedAssetId",
  "Optional asset reference": "common.optional",
  "File size (bytes)": "field.fileSizeBytes",
  "Hosted asset metadata": "field.hostedAssetMetadata",
  "Optional asset properties retained with this document.": "field.hostedAssetMetadataNote",
  "Local checkout destination": "field.localCheckout",
  "Create a direct dynamic short link to a Telebirr or other hosted checkout URL.": "field.localCheckoutNote",
  "Payment / checkout URL": "field.checkoutUrl",
  "Payment handling:": "field.paymentHandling",
  "FaidATech stores the checkout destination and redirects visitors. It does not collect or process payment details.": "field.paymentHandlingNote",
  "Choose a destination type to add its details.": "field.chooseDestination",
  "Add field": "field.addMetadata",
  "Key": "field.metadataKey",
  "Value": "field.metadataValue",
 };

type Translator = ReturnType<typeof useI18n>["t"];
const vCardSocialPlaceholders = {
  telegram: "@username",
  whatsapp: "+251 9… or wa.me link",
  linkedin: "username or linkedin.com/in/…",
  x: "@username",
  instagram: "@username",
  youtube: "@channel or channel URL",
  tiktok: "@username",
  meeting: "calendly.com/username or meeting URL",
} as const;

function localizedCopy(value: string | undefined, t: Translator): string | undefined {
  if (!value) return value;
  const key = copyKeys[value];
  return key ? t(key) : value;
}

function TextField({ label, value, onChange, placeholder, type = "text", required = false }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; type?: string; required?: boolean }) {
  const { t } = useI18n();
  return (
    <label className="block text-sm font-semibold text-slate-700">
      <span>{localizedCopy(label, t)}{required ? <span className="ms-1 text-rose-600">*</span> : null}</span>
      <input type={type} dir="auto" value={value} onChange={(event) => onChange(event.target.value)} placeholder={localizedCopy(placeholder, t)} required={required} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-normal text-faida-navy outline-none transition placeholder:text-slate-400 focus:border-faida-teal focus:ring-4 focus:ring-teal-50" />
    </label>
  );
}

function TextArea({ label, value, onChange, placeholder, rows = 3 }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; rows?: number }) {
  const { t } = useI18n();
  return (
    <label className="block text-sm font-semibold text-slate-700">
      <span>{localizedCopy(label, t)}</span>
      <textarea dir="auto" value={value} onChange={(event) => onChange(event.target.value)} placeholder={localizedCopy(placeholder, t)} rows={rows} className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-normal leading-6 text-faida-navy outline-none transition placeholder:text-slate-400 focus:border-faida-teal focus:ring-4 focus:ring-teal-50" />
    </label>
  );
}

function SectionTitle({ title, note }: { title: string; note?: string }) {
  const { t } = useI18n();
  return <div className="border-b border-slate-100 pb-3"><h3 className="text-base font-semibold text-faida-navy">{localizedCopy(title, t)}</h3>{note ? <p className="mt-1 text-xs leading-5 text-faida-slate">{localizedCopy(note, t)}</p> : null}</div>;
}

function QrColorControl({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  return <div className="min-w-0">
    <p className="mb-1 text-xs font-semibold text-slate-700">{label}</p>
    <div className="grid grid-cols-[3rem_minmax(0,1fr)] items-end gap-2">
      <input type="color" aria-label={`${label} color picker`} value={value} onChange={(event) => { const next = event.target.value.toUpperCase(); setDraft(next); onChange(next); }} className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1" />
      <div className="min-w-0">
        <label htmlFor={`${id}-hex`} className="mb-1 block text-[11px] font-medium text-slate-500">Hex</label>
        <input id={`${id}-hex`} type="text" inputMode="text" aria-label={`${label} hex color`} value={draft} onChange={(event) => { const next = event.target.value; setDraft(next); if (/^#[0-9a-fA-F]{6}$/.test(next)) onChange(next.toUpperCase()); }} onBlur={() => { if (!/^#[0-9a-fA-F]{6}$/.test(draft)) setDraft(value); }} placeholder="#0F172A" className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 font-mono text-sm font-normal text-faida-navy outline-none focus:border-faida-teal focus:ring-4 focus:ring-teal-50" />
      </div>
    </div>
  </div>;
}

function QuickLinkStylePreview({ form }: { form: WizardForm }) {
  const size = 29;
  const background = form.profile.qrPageBackground;
  const foreground = form.branding.qrForeground;
  const eyeColor = form.profile.qrEyeColor;
  const finderOrigins = [[0, 0], [size - 7, 0], [0, size - 7]] as const;
  const inFinderArea = (x: number, y: number) =>
    (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
  const frameClasses: Record<WizardForm["profile"]["qrFrame"], string> = {
    none: "border border-transparent",
    square: "rounded-none border-4 border-slate-900",
    rounded: "rounded-3xl border-4 border-slate-900",
    badge: "rounded-3xl border-4 border-slate-900",
    circle: "rounded-full border-4 border-slate-900",
    brand: "rounded-3xl border-4 border-emerald-600",
  };
  const isLogoVisible = form.profile.qrLogoPlacement !== "none";
  const logoLabel = form.branding.brandName.trim().slice(0, 2).toUpperCase() || "FT";
  const renderLogo = (className: string) => (
    <div className={`grid place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white text-[10px] font-black text-slate-700 shadow-sm ${className}`}>
      {form.branding.logoUrl ? <img src={form.branding.logoUrl} alt={form.branding.brandName || "Brand logo"} className="h-full w-full object-contain" /> : logoLabel}
    </div>
  );

  return (
    <div className="mt-4 rounded-xl border border-cyan-100 bg-white p-4">
      <div className="mb-3">
        <h4 className="text-sm font-semibold text-slate-800">Live QR preview</h4>
        <p className="mt-0.5 text-xs text-slate-500">Updates as you change the style controls above.</p>
      </div>
      <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="flex min-h-56 items-center justify-center rounded-xl bg-slate-100 p-4">
          <div className={`relative flex w-full max-w-52 flex-col items-center gap-2 p-2 ${frameClasses[form.profile.qrFrame]}`} style={{ borderColor: form.profile.qrFrame === "none" ? "transparent" : eyeColor }}>
            {form.profile.qrLogoPlacement === "above" ? renderLogo("h-8 w-8") : null}
            <div className="relative w-full">
              <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Live QR styling preview" className="block h-auto w-full" shapeRendering="crispEdges">
                <rect width={size} height={size} fill={background} />
                {Array.from({ length: size * size }, (_, index) => {
                  const x = index % size;
                  const y = Math.floor(index / size);
                  if (inFinderArea(x, y)) return null;
                  const pattern = (x * 17 + y * 31 + x * y * 7 + ((x + y) % 5) * 13) % 19;
                  if (pattern >= 9) return null;
                  const key = `${x}-${y}`;
                  if (form.profile.qrDots === "circle") return <circle key={key} cx={x + 0.5} cy={y + 0.5} r="0.46" fill={foreground} />;
                  if (form.profile.qrDots === "round") return <rect key={key} x={x + 0.04} y={y + 0.04} width="0.92" height="0.92" rx="0.28" fill={foreground} />;
                  if (form.profile.qrDots === "diamond") return <path key={key} d={`M ${x + 0.5} ${y + 0.04} L ${x + 0.96} ${y + 0.5} L ${x + 0.5} ${y + 0.96} L ${x + 0.04} ${y + 0.5} Z`} fill={foreground} />;
                  if (form.profile.qrDots === "heart") return <path key={key} d={`M ${x + 0.5} ${y + 0.92} C ${x + 0.38} ${y + 0.78}, ${x + 0.06} ${y + 0.55}, ${x + 0.06} ${y + 0.31} C ${x + 0.06} ${y + 0.02}, ${x + 0.43} ${y - 0.02}, ${x + 0.5} ${y + 0.25} C ${x + 0.57} ${y - 0.02}, ${x + 0.94} ${y + 0.02}, ${x + 0.94} ${y + 0.31} C ${x + 0.94} ${y + 0.55}, ${x + 0.62} ${y + 0.78}, ${x + 0.5} ${y + 0.92} Z`} fill={foreground} />;
                  if (form.profile.qrDots === "line") return <rect key={key} x={x + 0.03} y={y + 0.34} width="0.94" height="0.32" rx="0.16" fill={foreground} />;
                  return <rect key={key} x={x} y={y} width="1" height="1" fill={foreground} />;
                })}
                {finderOrigins.map(([x, y], index) => {
                  const radius = form.profile.qrDots === "circle" ? 3.5 : form.profile.qrDots === "round" ? 1.2 : 0;
                  return <g key={`finder-${index}`}>
                    <rect x={x} y={y} width="7" height="7" rx={radius} fill={eyeColor} />
                    <rect x={x + 1} y={y + 1} width="5" height="5" rx={Math.max(0, radius - 0.4)} fill={background} />
                    <rect x={x + 2} y={y + 2} width="3" height="3" rx={Math.max(0, radius - 0.8)} fill={eyeColor} />
                  </g>;
                })}
              </svg>
              {form.profile.qrLogoPlacement === "center" && isLogoVisible ? renderLogo("absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2") : null}
            </div>
            {form.profile.qrFrame === "badge" ? <span className="rounded-full px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-white" style={{ backgroundColor: eyeColor }}>Scan me</span> : null}
          </div>
        </div>
        <div className="space-y-2 text-xs text-slate-600">
          <p><span className="font-semibold text-slate-800">Page background:</span> <span className="font-mono">{background}</span></p>
          <p><span className="font-semibold text-slate-800">Module color:</span> <span className="font-mono">{foreground}</span></p>
          <p><span className="font-semibold text-slate-800">Eye / frame accent:</span> <span className="font-mono">{eyeColor}</span></p>
          <p><span className="font-semibold text-slate-800">Modules:</span> {form.profile.qrDots}</p>
          <p><span className="font-semibold text-slate-800">Frame:</span> {form.profile.qrFrame}</p>
          <p><span className="font-semibold text-slate-800">Logo:</span> {form.profile.qrLogoPlacement === "none" ? "Hidden" : form.profile.qrLogoPlacement === "above" ? "Above QR" : "Center"}</p>
        </div>
      </div>
    </div>
  );
}

function KeyValueEditor({ title, note, rows, onChange }: { title: string; note?: string; rows: { key: string; value: string }[]; onChange: (rows: { key: string; value: string }[]) => void }) {
  const { t } = useI18n();
  const translatedTitle = localizedCopy(title, t) ?? title;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3"><div><h4 className="text-sm font-semibold text-slate-700">{translatedTitle}</h4>{note ? <p className="mt-0.5 text-xs text-faida-slate">{localizedCopy(note, t)}</p> : null}</div><button type="button" onClick={() => onChange([...rows, { key: "", value: "" }])} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-faida-navy hover:border-emerald-300">＋ {t("field.addMetadata")}</button></div>
      {rows.map((row, index) => (
        <div key={index} className="grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-[0.8fr_1.2fr_auto]">
          <input aria-label={`${translatedTitle} ${t("field.metadataKey")}`} value={row.key} onChange={(event) => onChange(rows.map((item, i) => i === index ? { ...item, key: event.target.value } : item))} placeholder={t("field.metadataKey")} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-faida-teal" />
          <input aria-label={`${translatedTitle} ${t("field.metadataValue")}`} value={row.value} onChange={(event) => onChange(rows.map((item, i) => i === index ? { ...item, value: event.target.value } : item))} placeholder={t("field.metadataValue")} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-faida-teal" />
          <button type="button" aria-label={t("field.removeMetadata")} onClick={() => onChange(rows.filter((_, i) => i !== index))} className="rounded-lg px-2 text-sm text-slate-400 hover:bg-rose-50 hover:text-rose-700">×</button>
        </div>
      ))}
    </div>
  );
}

export default function PayloadEditor({ form, setFormAction }: { form: WizardForm; setFormAction: (next: WizardForm) => void }) {
  const { t } = useI18n();
  const purpose = form.purpose as WizardPurpose | null;
  const [uploadingPortfolio, setUploadingPortfolio] = useState<number | null>(null);
  const [portfolioUploadError, setPortfolioUploadError] = useState("");
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [bannerUploadError, setBannerUploadError] = useState("");

  async function cleanupVCardAsset(url: string) {
    if (!url.trim()) return;
    try {
      await fetch("/api/assets", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
    } catch {
      // Saved QR updates also reconcile unreferenced assets if this best-effort cleanup cannot run.
    }
  }

  async function uploadPortfolioImage(file: File | undefined, index: number) {
    if (!file) return;
    setPortfolioUploadError("");
    if (file.size > 2 * 1024 * 1024) {
      setPortfolioUploadError("Each portfolio image must be 2 MB or smaller.");
      return;
    }
    setUploadingPortfolio(index);
    try {
      const existingUrl = form.vcard.portfolioItems[index]?.imageUrl ?? "";
      const response = await uploadMultipartFile<VCardAssetUploadResponse>("/api/assets", file, { fields: existingUrl ? { replaceUrl: existingUrl } : undefined });
      const result = response.data;
      if (!response.ok || !result.data?.url) throw new Error(result.error?.message || "Portfolio image upload failed.");
      if (existingUrl) void cleanupVCardAsset(existingUrl);
      setFormAction({ ...form, vcard: { ...form.vcard, portfolioItems: form.vcard.portfolioItems.map((row, i) => i === index ? { ...row, imageUrl: result.data!.url! } : row) } });
    } catch (error) {
      setPortfolioUploadError(error instanceof Error ? error.message : "Portfolio image upload failed.");
    } finally {
      setUploadingPortfolio(null);
    }
  }

  async function uploadBannerImage(file: File | undefined) {
    if (!file) return;
    setBannerUploadError("");
    if (file.size > 2 * 1024 * 1024) {
      setBannerUploadError("The banner image must be 2 MB or smaller.");
      return;
    }
    setUploadingBanner(true);
    try {
      const existingUrl = form.vcard.bannerImageUrl;
      const response = await uploadMultipartFile<VCardAssetUploadResponse>("/api/assets", file, {
        fields: existingUrl.startsWith("/manus-storage/") ? { replaceUrl: existingUrl } : undefined,
      });
      const result = response.data;
      if (!response.ok || !result.data?.url) throw new Error(result.error?.message || "Banner image upload failed.");
      if (existingUrl.startsWith("/manus-storage/")) void cleanupVCardAsset(existingUrl);
      setFormAction({ ...form, vcard: { ...form.vcard, bannerImageUrl: result.data!.url! } });
    } catch (error) {
      setBannerUploadError(error instanceof Error ? error.message : "Banner image upload failed.");
    } finally {
      setUploadingBanner(false);
    }
  }

  if (purpose === "SECTOR_PROFILE") return <SectorProfileEditor form={form} setFormAction={setFormAction} />;

  if (purpose === "LANDING_PAGE") {
    return (
      <div className="space-y-5">
        <SectionTitle title="Landing-page content" note="Create a flexible mobile destination with a title, story, and optional call to action." />
        <TextField label="Hero image URL" value={form.landing.imageUrl} onChange={(value) => setFormAction({ ...form, landing: { ...form.landing, imageUrl: value } })} placeholder="https://images.example.com/…" type="url" />
        <TextField label="Short summary" value={form.landing.summary} onChange={(value) => setFormAction({ ...form, landing: { ...form.landing, summary: value } })} placeholder="A concise introduction" />
        <TextArea label="Page body" value={form.landing.body} onChange={(value) => setFormAction({ ...form, landing: { ...form.landing, body: value } })} placeholder="Write the visitor-facing content…" rows={6} />
        <div className="grid gap-4 sm:grid-cols-2"><TextField label="Button label" value={form.landing.buttonLabel} onChange={(value) => setFormAction({ ...form, landing: { ...form.landing, buttonLabel: value } })} placeholder="Learn more" /><TextField label="Button URL" value={form.landing.buttonUrl} onChange={(value) => setFormAction({ ...form, landing: { ...form.landing, buttonUrl: value } })} placeholder="https://example.com" type="url" /></div>
      </div>
    );
  }

  if (purpose === "VCARD") {
    return (
      <div className="space-y-5">
        <SectionTitle title="Contact details" note="All fields are optional. Add only the details you want visitors to see and save." />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><TextField label="Full name" value={form.vcard.fullName} onChange={(value) => { const parts = value.trim().split(/\s+/).filter(Boolean); setFormAction({ ...form, vcard: { ...form.vcard, fullName: value, firstName: parts[0] ?? "", lastName: parts.slice(1).join(" ") } }); }} placeholder="Aster Bekele" /></div>
          <TextField label="Role / title" value={form.vcard.jobTitle} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, jobTitle: value } })} placeholder="Managing Director" />
          <TextField label="Company / organization" value={form.vcard.organization} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, organization: value } })} placeholder="Company or organization" />
          <TextField label="Phone number" value={form.vcard.phone} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, phone: value } })} placeholder="+251 9…" type="tel" />
          <TextField label="Email" value={form.vcard.email} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, email: value } })} placeholder="name@example.com" type="email" />
          <TextField label="Website / portfolio" value={form.vcard.website} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, website: value } })} placeholder="https://example.com" type="url" />
          <TextField label="Location / city" value={form.vcard.location} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, location: value, address: value } })} placeholder="Addis Ababa, Ethiopia" />
          <TextField label="Custom map URL (optional)" value={form.vcard.locationMapUrl} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, locationMapUrl: value } })} placeholder="https://maps.google.com/…" type="url" />
          <div className="sm:col-span-2"><TextArea label="Working days & hours (optional)" value={form.vcard.workingHours} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, workingHours: value } })} placeholder="Monday–Friday, 9:00 AM–5:00 PM" rows={2} /></div>
          <div className="sm:col-span-2"><TextArea label="Short bio" value={form.vcard.shortBio} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, shortBio: value } })} placeholder="A brief introduction visitors can read on your card." rows={3} /></div>
        </div>
        <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
          <div><h4 className="text-sm font-semibold text-slate-700">Social & messaging profiles</h4><p className="mt-0.5 text-xs text-faida-slate">Enter a username or handle; profile links are built automatically. Paste a full profile URL when you prefer.</p></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {vCardSocialPresets.map((platform) => <label key={platform} className="block text-sm font-semibold text-slate-700">
              <span className="flex items-center gap-2"><VCardIcon name={platform} size={17} />{vCardSocialLabels[platform]}</span>
              <input type="text" value={form.vcard.socialProfiles[platform]} onChange={(event) => setFormAction({ ...form, vcard: { ...form.vcard, socialProfiles: { ...form.vcard.socialProfiles, [platform]: event.target.value } } })} placeholder={vCardSocialPlaceholders[platform]} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-normal outline-none focus:border-faida-teal focus:ring-4 focus:ring-teal-50" />
            </label>)}
          </div>
          <div className="flex items-center justify-between gap-3"><div><h4 className="text-sm font-semibold text-slate-700">Custom links</h4><p className="mt-0.5 text-xs text-faida-slate">Add a label and URL for any other profile or destination.</p></div><button type="button" onClick={() => setFormAction({ ...form, socialLinks: [...form.socialLinks, { platform: "Custom", label: "", url: "" }] })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-faida-navy hover:border-emerald-300">＋ Add custom link</button></div>
          {form.socialLinks.map((link, index) => (
            <div key={index} className="grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-[1fr_1.5fr_auto]">
              <input aria-label="Custom link label" value={link.label} onChange={(event) => setFormAction({ ...form, socialLinks: form.socialLinks.map((item, i) => i === index ? { ...item, platform: "Custom", label: event.target.value } : item) })} placeholder="Link label" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-faida-teal" />
              <input aria-label="Custom link URL" type="url" value={link.url} onChange={(event) => setFormAction({ ...form, socialLinks: form.socialLinks.map((item, i) => i === index ? { ...item, url: event.target.value } : item) })} placeholder="https://…" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-faida-teal" />
              <button type="button" aria-label="Remove custom link" onClick={() => setFormAction({ ...form, socialLinks: form.socialLinks.filter((_, i) => i !== index) })} className="rounded-lg px-2 text-sm text-slate-400 hover:bg-rose-50 hover:text-rose-700">×</button>
            </div>
          ))}
        </div>
        <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between gap-3"><div><h4 className="text-sm font-semibold text-slate-700">Recent work / portfolio</h4><p className="mt-0.5 text-xs text-faida-slate">Add up to 15 images by URL or file upload, with a short caption. Only complete images appear publicly.</p></div><button type="button" disabled={form.vcard.portfolioItems.length >= 15} onClick={() => setFormAction({ ...form, vcard: { ...form.vcard, portfolioItems: [...form.vcard.portfolioItems, { imageUrl: "", caption: "" }] } })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-faida-navy hover:border-emerald-300 disabled:cursor-not-allowed disabled:opacity-40">＋ Add image</button></div>
          {form.vcard.portfolioItems.map((item, index) => <div key={index} className="grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-[1.2fr_1fr_auto]">
            <div>
              <TextField label={`Image ${index + 1} URL or link`} value={item.imageUrl.startsWith("/manus-storage/") ? "" : item.imageUrl} onChange={(value) => { const previous = form.vcard.portfolioItems[index]?.imageUrl ?? ""; if (previous && previous !== value) void cleanupVCardAsset(previous); setFormAction({ ...form, vcard: { ...form.vcard, portfolioItems: form.vcard.portfolioItems.map((row, i) => i === index ? { ...row, imageUrl: value } : row) } }); }} placeholder="https://example.com/work.jpg" type="url" />
              <div className="mt-2 flex flex-wrap items-center gap-2"><label htmlFor={`vcard-portfolio-upload-${index}`} className="inline-flex cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-faida-navy hover:border-faida-teal">{uploadingPortfolio === index ? "Uploading…" : item.imageUrl.startsWith("/manus-storage/") ? "Replace uploaded file" : "Upload image file"}</label><input id={`vcard-portfolio-upload-${index}`} type="file" accept="image/png,image/jpeg,image/webp" disabled={uploadingPortfolio !== null} onChange={(event) => { void uploadPortfolioImage(event.currentTarget.files?.[0], index); event.currentTarget.value = ""; }} className="sr-only" />{item.imageUrl.startsWith("/manus-storage/") ? <span className="text-[11px] text-faida-slate">Uploaded image attached</span> : null}</div>
            </div>
            <TextField label="Caption" value={item.caption} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, portfolioItems: form.vcard.portfolioItems.map((row, i) => i === index ? { ...row, caption: value } : row) } })} placeholder="A short description" required={Boolean(item.imageUrl.trim())} />
            <button type="button" aria-label={`Remove portfolio image ${index + 1}`} onClick={() => { void cleanupVCardAsset(item.imageUrl); setFormAction({ ...form, vcard: { ...form.vcard, portfolioItems: form.vcard.portfolioItems.filter((_, i) => i !== index) } }); }} className="self-end rounded-lg px-2 py-2 text-sm text-slate-400 hover:bg-rose-50 hover:text-rose-700">×</button>
          </div>)}
          {portfolioUploadError ? <p role="alert" className="text-xs text-rose-700">{portfolioUploadError}</p> : null}
        </div>
        <div className="space-y-4 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
          <SectionTitle title="Profile card design" note="Choose accessible colors and the profile image placement and shape. Upload or replace the image in Branding above." />
          <div className="grid gap-4 sm:grid-cols-2">
            <QrColorControl id="vcard-page-background" label="Page background" value={form.vcard.pageBackground} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, pageBackground: value } })} />
            <QrColorControl id="vcard-card-background" label="Card background" value={form.vcard.cardBackground} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, cardBackground: value } })} />
            <QrColorControl id="vcard-surface-background" label="Surface background" value={form.vcard.surfaceBackground} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, surfaceBackground: value } })} />
            <QrColorControl id="vcard-text-color" label="Text color" value={form.vcard.textColor} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, textColor: value } })} />
            <QrColorControl id="vcard-muted-text-color" label="Muted text color" value={form.vcard.mutedTextColor} onChange={(value) => setFormAction({ ...form, vcard: { ...form.vcard, mutedTextColor: value } })} />
            <QrColorControl id="vcard-accent-color" label="Brand accent color" value={form.branding.accentColor} onChange={(value) => setFormAction({ ...form, branding: { ...form.branding, accentColor: value } })} />
            <label className="block text-sm font-semibold text-slate-700"><span>Profile image placement</span><select value={form.vcard.profileImagePlacement} onChange={(event) => setFormAction({ ...form, vcard: { ...form.vcard, profileImagePlacement: event.target.value as typeof form.vcard.profileImagePlacement } })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="center">Center</option><option value="top">Top</option><option value="left">Left</option><option value="right">Right</option><option value="bannerOverlap">Banner + Overlap</option></select></label>
            {form.vcard.profileImagePlacement === "bannerOverlap" ? <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-white p-3">
              <div><h4 className="text-sm font-semibold text-slate-700">Banner background image</h4><p className="mt-0.5 text-xs text-faida-slate">Optional image displayed behind the overlapping profile photo.</p></div>
              <div className="mt-2">
                <TextField label="Banner background image URL" value={form.vcard.bannerImageUrl.startsWith("/manus-storage/") ? "" : form.vcard.bannerImageUrl} onChange={(value) => { const previous = form.vcard.bannerImageUrl; if (previous.startsWith("/manus-storage/") && previous !== value) void cleanupVCardAsset(previous); setFormAction({ ...form, vcard: { ...form.vcard, bannerImageUrl: value } }); }} placeholder="https://example.com/banner.jpg" type="url" />
                <div className="mt-2 flex flex-wrap items-center gap-2"><label htmlFor="vcard-banner-upload" className="inline-flex cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-faida-navy hover:border-faida-teal">{uploadingBanner ? "Uploading…" : form.vcard.bannerImageUrl.startsWith("/manus-storage/") ? "Replace uploaded banner image" : "Upload banner image"}</label><input id="vcard-banner-upload" type="file" accept="image/png,image/jpeg,image/webp" disabled={uploadingBanner} onChange={(event) => { void uploadBannerImage(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} className="sr-only" />{form.vcard.bannerImageUrl.startsWith("/manus-storage/") ? <span className="text-[11px] text-faida-slate">Uploaded banner image attached</span> : null}{form.vcard.bannerImageUrl ? <button type="button" onClick={() => { void cleanupVCardAsset(form.vcard.bannerImageUrl); setFormAction({ ...form, vcard: { ...form.vcard, bannerImageUrl: "" } }); }} className="rounded-lg px-2 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50">Remove banner image</button> : null}</div>
                {bannerUploadError ? <p role="alert" className="mt-2 text-xs text-rose-700">{bannerUploadError}</p> : null}
              </div>
            </div> : null}
            <label className="block text-sm font-semibold text-slate-700"><span>Profile photo / logo shape</span><select value={form.vcard.profileImageShape} onChange={(event) => setFormAction({ ...form, vcard: { ...form.vcard, profileImageShape: event.target.value as typeof form.vcard.profileImageShape } })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="circle">Classic Circle</option><option value="squircle">Squircle</option><option value="arch">Arch / Vault</option><option value="roundedSquare">Rounded Square</option><option value="hexagon">Hexagon</option><option value="octagon">Soft Octagon / Jewel Frame</option><option value="pill">Pill / Vertical Capsule</option><option value="diamond">Soft Diamond / Tilted Frame</option><option value="doubleCircle">Framed Circle with Double Border</option><option value="square">Minimal Square / Sharp Frame</option></select></label>
          </div>
        </div>
        <div className="space-y-4 rounded-2xl border border-cyan-100 bg-cyan-50/70 p-4">
          <SectionTitle title="QR styling and print identity" note="These controls match Quick Link QR styling. The logo itself is managed in Branding above." />
          <div className="grid gap-4 sm:grid-cols-2">
            <QrColorControl id="vcard-qr-page-background" label="QR page background" value={form.profile.qrPageBackground} onChange={(value) => setFormAction({ ...form, profile: { ...form.profile, qrPageBackground: value } })} />
            <QrColorControl id="vcard-qr-modules-color" label="QR body / modules color" value={form.branding.qrForeground} onChange={(value) => setFormAction({ ...form, branding: { ...form.branding, qrForeground: value } })} />
            <QrColorControl id="vcard-qr-eye-color" label="QR eyes / frame accent color" value={form.profile.qrEyeColor} onChange={(value) => setFormAction({ ...form, profile: { ...form.profile, qrEyeColor: value } })} />
            <label className="block text-sm font-semibold text-slate-700"><span>QR frame</span><select value={form.profile.qrFrame} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrFrame: event.target.value as typeof form.profile.qrFrame } })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="none">None</option><option value="square">Square</option><option value="rounded">Rounded</option><option value="badge">Badge</option><option value="circle">Circle</option><option value="brand">Brand frame</option></select></label>
            <label className="block text-sm font-semibold text-slate-700"><span>QR modules</span><select value={form.profile.qrDots} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrDots: event.target.value as typeof form.profile.qrDots } })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="square">Square</option><option value="round">Round</option><option value="circle">Circle</option><option value="diamond">Diamond</option><option value="heart">Heart</option><option value="line">Line / Bars</option></select></label>
            <label className="block text-sm font-semibold text-slate-700"><span>QR logo placement</span><select value={form.profile.qrLogoPlacement} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrLogoPlacement: event.target.value as typeof form.profile.qrLogoPlacement } })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="none">No logo</option><option value="center">Center</option><option value="above">Above QR</option></select></label>
          </div>
          <QuickLinkStylePreview form={form} />
        </div>
      </div>
    );
  }

  if (purpose === "MENU") {
    return (
      <div className="space-y-5">
        <SectionTitle title="Menu items" note="Items with the same category name appear together in the visitor menu." />
        {form.menuItems.map((item, index) => (
          <div key={index} className="relative grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
            <div className="absolute end-3 top-3"><button type="button" disabled={form.menuItems.length === 1} onClick={() => setFormAction({ ...form, menuItems: form.menuItems.filter((_, i) => i !== index) })} aria-label={t("field.removeMenuItem")} className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-30">×</button></div>
            <div className="pe-8"><TextField label="Item name" value={item.name} onChange={(value) => setFormAction({ ...form, menuItems: form.menuItems.map((row, i) => i === index ? { ...row, name: value } : row) })} placeholder="Special coffee" required /></div>
            <TextField label="Category" value={item.category} onChange={(value) => setFormAction({ ...form, menuItems: form.menuItems.map((row, i) => i === index ? { ...row, category: value } : row) })} placeholder="Coffee" required />
            <TextField label="Category description" value={item.categoryDescription} onChange={(value) => setFormAction({ ...form, menuItems: form.menuItems.map((row, i) => i === index ? { ...row, categoryDescription: value } : row) })} placeholder="Optional category note" />
            <TextField label="Price (ETB)" value={item.priceETB} onChange={(value) => setFormAction({ ...form, menuItems: form.menuItems.map((row, i) => i === index ? { ...row, priceETB: value } : row) })} placeholder="120" type="number" required />
            <TextField label="Description" value={item.description} onChange={(value) => setFormAction({ ...form, menuItems: form.menuItems.map((row, i) => i === index ? { ...row, description: value } : row) })} placeholder="Roasted locally" />
            <TextField label="Item image URL" value={item.imageUrl} onChange={(value) => setFormAction({ ...form, menuItems: form.menuItems.map((row, i) => i === index ? { ...row, imageUrl: value } : row) })} placeholder={`https://… (${t("common.optional")})`} type="url" />
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 sm:col-span-2"><input type="checkbox" checked={item.isAvailable} onChange={(event) => setFormAction({ ...form, menuItems: form.menuItems.map((row, i) => i === index ? { ...row, isAvailable: event.target.checked } : row) })} className="h-4 w-4 rounded border-slate-300 accent-emerald-600" />{t("field.availableToOrder")}</label>
          </div>
        ))}
        <button type="button" onClick={() => setFormAction({ ...form, menuItems: [...form.menuItems, { name: "", category: "", categoryDescription: "", priceETB: "", currency: "ETB", description: "", imageUrl: "", imageUrls: [], isAvailable: true, dietaryTags: [] }] })} className="rounded-xl border border-dashed border-slate-300 px-4 py-2.5 text-sm font-bold text-faida-navy transition hover:border-faida-teal hover:bg-teal-50/40">＋ {t("field.addAnotherItem")}</button>
        <div className="space-y-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
          <SectionTitle title="Telebirr checkout metadata" note="Optional. Adds a checkout button to the public menu when a URL is supplied." />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="Merchant name" value={form.telebirr.merchantName} onChange={(value) => setFormAction({ ...form, telebirr: { ...form.telebirr, merchantName: value } })} placeholder="Merchant or restaurant" />
            <TextField label="Merchant code" value={form.telebirr.merchantCode} onChange={(value) => setFormAction({ ...form, telebirr: { ...form.telebirr, merchantCode: value } })} placeholder="Optional code" />
            <div className="sm:col-span-2"><TextField label="Checkout URL" value={form.telebirr.checkoutUrl} onChange={(value) => setFormAction({ ...form, telebirr: { ...form.telebirr, checkoutUrl: value } })} placeholder="https://…" type="url" /></div>
          </div>
          <KeyValueEditor title="Additional Telebirr metadata" note="Optional provider metadata stored alongside the checkout link." rows={form.telebirr.metadata} onChange={(metadata) => setFormAction({ ...form, telebirr: { ...form.telebirr, metadata } })} />
        </div>
      </div>
    );
  }

  if (purpose === "TOURISM_AUDIO") {
    return (
      <div className="space-y-5">
        <SectionTitle title="Audio & place details" note="Add one or more audio links, the location coordinates, transcripts, and heritage media." />
        <TextArea label="Guide summary" value={form.tourismSummary} onChange={(value) => setFormAction({ ...form, tourismSummary: value })} placeholder="A short introduction for visitors" rows={2} />
        <div className="grid gap-4 sm:grid-cols-2">
          {supportedLanguages.map((language) => <TextField key={language.id} label={t("field.audioUrl", { language: language.label })} value={form.audioLinks[language.id]} onChange={(value) => setFormAction({ ...form, audioLinks: { ...form.audioLinks, [language.id]: value } })} placeholder="https://…/audio.mp3" type="url" />)}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Latitude" value={form.gps.latitude} onChange={(value) => setFormAction({ ...form, gps: { ...form.gps, latitude: value } })} placeholder="9.0192" type="number" required />
          <TextField label="Longitude" value={form.gps.longitude} onChange={(value) => setFormAction({ ...form, gps: { ...form.gps, longitude: value } })} placeholder="38.7525" type="number" required />
          <TextField label="Altitude (meters)" value={form.gps.altitudeMeters} onChange={(value) => setFormAction({ ...form, gps: { ...form.gps, altitudeMeters: value } })} placeholder="Optional" type="number" />
        </div>
        <div className="space-y-4">
          <div><h4 className="text-sm font-semibold text-slate-700">{t("field.transcriptEditor")}</h4><p className="mt-1 text-xs text-faida-slate">{t("field.transcriptNote")}</p></div>
          {supportedLanguages.map((language) => <TextArea key={language.id} label={t("field.transcriptLanguage", { language: language.label })} value={form.transcripts[language.id]} onChange={(value) => setFormAction({ ...form, transcripts: { ...form.transcripts, [language.id]: value } })} placeholder={t("placeholder.transcript", { language: language.label })} rows={3} />)}
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3"><div><h4 className="text-sm font-semibold text-slate-700">{t("field.historicalMedia")}</h4><p className="mt-0.5 text-xs text-faida-slate">{t("field.mediaArchiveNote")}</p></div><button type="button" onClick={() => setFormAction({ ...form, historicalMedia: [...form.historicalMedia, { kind: "DOCUMENT", url: "", title: "", caption: "", assetId: "" }] })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-faida-navy hover:border-emerald-300">＋ {t("field.addMedia")}</button></div>
          {form.historicalMedia.map((item, index) => (
            <div key={index} className="relative grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
              <button type="button" aria-label={t("field.removeHistoricalMedia")} onClick={() => setFormAction({ ...form, historicalMedia: form.historicalMedia.filter((_, i) => i !== index) })} className="absolute end-3 top-3 grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700">×</button>
              <label className="block text-sm font-semibold text-slate-700">{t("field.mediaType")}<select value={item.kind} onChange={(event) => setFormAction({ ...form, historicalMedia: form.historicalMedia.map((row, i) => i === index ? { ...row, kind: event.target.value as typeof row.kind } : row) })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-normal outline-none focus:border-faida-teal"><option value="IMAGE">{t("field.mediaTypeImage")}</option><option value="VIDEO">{t("field.mediaTypeVideo")}</option><option value="AUDIO">{t("field.mediaTypeAudio")}</option><option value="DOCUMENT">{t("field.mediaTypeDocument")}</option></select></label>
              <div className="pe-8"><TextField label="Media title" value={item.title} onChange={(value) => setFormAction({ ...form, historicalMedia: form.historicalMedia.map((row, i) => i === index ? { ...row, title: value } : row) })} placeholder="Archive item" /></div>
              <TextField label="Media URL" value={item.url} onChange={(value) => setFormAction({ ...form, historicalMedia: form.historicalMedia.map((row, i) => i === index ? { ...row, url: value } : row) })} placeholder="https://…" type="url" />
              <TextField label="Asset ID" value={item.assetId} onChange={(value) => setFormAction({ ...form, historicalMedia: form.historicalMedia.map((row, i) => i === index ? { ...row, assetId: value } : row) })} placeholder="Optional" />
              <div className="sm:col-span-2"><TextArea label="Caption" value={item.caption} onChange={(value) => setFormAction({ ...form, historicalMedia: form.historicalMedia.map((row, i) => i === index ? { ...row, caption: value } : row) })} placeholder="Optional visitor context" rows={2} /></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (purpose === "PDF") {
    return (
      <div className="space-y-5">
        <SectionTitle title="Hosted document" note="The short code redirects visitors to this PDF while its hosted file metadata remains editable." />
        <TextField label="PDF URL" value={form.pdf.fileUrl} onChange={(value) => setFormAction({ ...form, pdf: { ...form.pdf, fileUrl: value } })} placeholder="https://files.example.com/guide.pdf" type="url" required />
        <div className="grid gap-4 sm:grid-cols-2"><TextField label="File name" value={form.pdf.fileName} onChange={(value) => setFormAction({ ...form, pdf: { ...form.pdf, fileName: value } })} placeholder="Visitor-guide.pdf" required /><TextField label="Hosted asset ID" value={form.pdf.assetId} onChange={(value) => setFormAction({ ...form, pdf: { ...form.pdf, assetId: value } })} placeholder="Optional asset reference" /><TextField label="File size (bytes)" value={form.pdf.fileSizeBytes} onChange={(value) => setFormAction({ ...form, pdf: { ...form.pdf, fileSizeBytes: value } })} placeholder="Optional" type="number" /></div>
        <KeyValueEditor title="Hosted asset metadata" note="Optional asset properties retained with this document." rows={form.pdf.hostedAssetMetadata} onChange={(hostedAssetMetadata) => setFormAction({ ...form, pdf: { ...form.pdf, hostedAssetMetadata } })} />
      </div>
    );
  }

  if (purpose === "LOCAL_PAYMENTS") {
    return (
      <div className="space-y-5">
        <SectionTitle title="External destination" note="Create a direct QR link to an external website, checkout, or other HTTP(S) destination. The QR title above is its visitor-facing label." />
        <TextField label="Destination URL" value={form.paymentUrl} onChange={(value) => setFormAction({ ...form, paymentUrl: value })} placeholder="https://example.com" type="url" required />
        <div className="rounded-xl border border-cyan-100 bg-cyan-50/70 p-4">
          <h3 className="text-sm font-semibold text-slate-900">QR styling and print identity</h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">Choose the QR colors and shape. Upload or select a logo in Branding above, then choose its placement here.</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <QrColorControl id="quick-link-page-background" label="Page background" value={form.profile.qrPageBackground} onChange={(value) => setFormAction({ ...form, profile: { ...form.profile, qrPageBackground: value } })} />
            <QrColorControl id="quick-link-modules-color" label="QR body / modules color" value={form.branding.qrForeground} onChange={(value) => setFormAction({ ...form, branding: { ...form.branding, qrForeground: value } })} />
            <QrColorControl id="quick-link-eye-color" label="QR eyes / frame accent color" value={form.profile.qrEyeColor} onChange={(value) => setFormAction({ ...form, profile: { ...form.profile, qrEyeColor: value } })} />
            <label className="block text-sm font-semibold text-slate-700"><span>QR frame</span><select value={form.profile.qrFrame} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrFrame: event.target.value as typeof form.profile.qrFrame } })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="none">None</option><option value="square">Square</option><option value="rounded">Rounded</option><option value="badge">Badge</option><option value="circle">Circle</option><option value="brand">Brand frame</option></select></label>
            <label className="block text-sm font-semibold text-slate-700"><span>QR modules</span><select value={form.profile.qrDots} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrDots: event.target.value as typeof form.profile.qrDots } })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="square">Square</option><option value="round">Round</option><option value="circle">Circle</option><option value="diamond">Diamond</option><option value="heart">Heart</option><option value="line">Line / Bars</option></select></label>
            <label className="block text-sm font-semibold text-slate-700"><span>Logo placement</span><select value={form.profile.qrLogoPlacement} onChange={(event) => setFormAction({ ...form, profile: { ...form.profile, qrLogoPlacement: event.target.value as typeof form.profile.qrLogoPlacement } })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="none">No logo</option><option value="center">Center</option><option value="above">Above QR</option></select></label>
          </div>
          <QuickLinkStylePreview form={form} />
        </div>
      </div>
    );
  }

  return <p className="text-sm text-faida-slate">{t("field.chooseDestination")}</p>;
}
