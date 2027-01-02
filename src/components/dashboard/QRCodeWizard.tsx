"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PayloadEditor from "@/components/dashboard/wizard/PayloadEditor";
import BrandingEditor from "@/components/dashboard/wizard/BrandingEditor";
import RestaurantMenuBuilder from "@/components/dashboard/wizard/RestaurantMenuBuilder";
import RestaurantLivePreview from "@/components/dashboard/wizard/RestaurantLivePreview";
import CafeMenuBuilder, { retailItemAttributeDefaults } from "@/components/dashboard/wizard/CafeMenuBuilder";
import BakeryMenuBuilder from "@/components/dashboard/wizard/BakeryMenuBuilder";
import FastFoodMenuBuilder from "@/components/dashboard/wizard/FastFoodMenuBuilder";
import JuiceMenuBuilder from "@/components/dashboard/wizard/JuiceMenuBuilder";
import LoungeMenuBuilder from "@/components/dashboard/wizard/LoungeMenuBuilder";
import CateringMenuBuilder from "@/components/dashboard/wizard/CateringMenuBuilder";
import SectorMenuBuilder from "@/components/dashboard/wizard/SectorMenuBuilder";
import { remainingSectorConfigs, sectorSettingsKey, sectorShellLabels, type RemainingSectorId } from "@/components/dashboard/wizard/sectors";
import CafeLivePreview from "@/components/dashboard/wizard/CafeLivePreview";
import SectorProfileExperience from "@/components/qr/SectorProfileExperience";
import StorageAllowanceIndicator from "@/components/dashboard/wizard/StorageAllowanceIndicator";
import DashboardPageHeading from "@/components/dashboard/DashboardPageHeading";
import {
  buildDestinationPayload,
  destinationForPurpose,
  emptyWizardForm,
  formFromRecord,
  normalizeWizardForm,
  normalizeVCardSocialUrl,
  vCardSocialLabels,
  vCardSocialPresets,
  validateWizardForm,
  type WizardForm,
  type WizardPurpose,
} from "@/components/dashboard/wizard/model";
import VCardIcon, { socialIconForPlatform } from "@/components/qr/VCardIcon";
import type { ApiErrorEnvelope } from "@/lib/qr/client-types";
import { getReadableTextColor } from "@/lib/qr/brand-presentation";
import { readDashboardPreferences, type QrExportFormatPreference } from "@/lib/dashboard-preferences";
import { useI18n } from "@/i18n/LocaleProvider";
import { localeMetadata } from "@/i18n/registry";
import { localizedOverride, localizedText } from "@/i18n/localized-content";
import { localizedApiError } from "@/i18n/api-errors";
import { businessDomains, businessSectors, customBusinessSector, type BusinessDomainId, type BusinessSector } from "@/lib/qr/businessSectors";
import { normalizePublicSlug } from "@/lib/qr/public-slug";

const purposeCards: { id: WizardPurpose; titleKey: "purpose.profile" | "purpose.landing" | "purpose.vcard" | "purpose.menu" | "purpose.tourism" | "purpose.pdf" | "purpose.payments"; summaryKey: "wizard.purposeProfileSummary" | "wizard.purposeLandingSummary" | "wizard.purposeVcardSummary" | "wizard.purposeMenuSummary" | "wizard.purposeTourismSummary" | "wizard.purposePdfSummary" | "wizard.purposePaymentsSummary"; mark: string }[] = [
  { id: "SECTOR_PROFILE", titleKey: "purpose.profile", summaryKey: "wizard.purposeProfileSummary", mark: "01" },
  { id: "LANDING_PAGE", titleKey: "purpose.landing", summaryKey: "wizard.purposeLandingSummary", mark: "WEB" },
  { id: "VCARD", titleKey: "purpose.vcard", summaryKey: "wizard.purposeVcardSummary", mark: "ID" },
  { id: "MENU", titleKey: "purpose.menu", summaryKey: "wizard.purposeMenuSummary", mark: "ETB" },
  { id: "TOURISM_AUDIO", titleKey: "purpose.tourism", summaryKey: "wizard.purposeTourismSummary", mark: "♫" },
  { id: "PDF", titleKey: "purpose.pdf", summaryKey: "wizard.purposePdfSummary", mark: "PDF" },
  { id: "LOCAL_PAYMENTS", titleKey: "purpose.payments", summaryKey: "wizard.purposePaymentsSummary", mark: "↗" },
];

const purposeSelectionCards: { id: WizardPurpose; title: string; summary: string; mark: string; variant: "link" | "vcard" | "business" | "tourism" | "profile"; badge?: string }[] = [
  { id: "LOCAL_PAYMENTS", title: "Quick Link / External URL", summary: "Send visitors directly to an external destination.", mark: "↗", variant: "link" },
  { id: "VCARD", title: "Simple vCard", summary: "Share contact details in a clean digital card.", mark: "VC", variant: "vcard" },
  { id: "MENU", title: "Focused Business / Menu", summary: "Present a focused menu and its key offerings.", mark: "MENU", variant: "business" },
  { id: "TOURISM_AUDIO", title: "Tourism & Heritage Guide", summary: "Guide visitors through places, stories, and media.", mark: "MAP", variant: "tourism" },
  { id: "SECTOR_PROFILE", title: "Full Sector Profile", summary: "Build a complete public profile with showcase sections.", mark: "01", variant: "profile", badge: "FLAGSHIP" },
];

const purposeSelectionStyles = {
  link: { card: "rounded-xl border-slate-300 bg-slate-50 hover:border-cyan-600", active: "border-cyan-700 bg-cyan-50 ring-2 ring-cyan-200", mark: "rounded-lg border border-cyan-300 bg-cyan-100 text-cyan-950", check: "border-cyan-700 bg-cyan-700 text-white", checkIdle: "border-slate-400 text-transparent", title: "text-slate-950", summary: "text-slate-700" },
  vcard: { card: "rounded-[1.5rem] border-emerald-300 bg-white hover:border-teal-700", active: "border-teal-700 bg-emerald-50 ring-2 ring-emerald-200", mark: "rounded-2xl border border-emerald-800 bg-emerald-800 text-white", check: "border-emerald-800 bg-emerald-800 text-white", checkIdle: "border-slate-400 text-transparent", title: "text-slate-950", summary: "text-slate-700" },
  business: { card: "rounded-2xl border-amber-300 bg-amber-50 hover:border-amber-700", active: "border-amber-700 bg-amber-100 ring-2 ring-amber-200", mark: "rounded-lg border border-amber-600 bg-amber-400 text-amber-950", check: "border-amber-700 bg-amber-600 text-white", checkIdle: "border-slate-400 text-transparent", title: "text-slate-950", summary: "text-slate-700" },
  tourism: { card: "rounded-[24px_14px_24px_14px] border-teal-400 bg-teal-50 hover:border-indigo-800", active: "border-teal-800 bg-teal-100 ring-2 ring-indigo-200", mark: "rounded-[14px_8px_14px_8px] border border-teal-900 bg-teal-900 text-white", check: "border-teal-900 bg-teal-900 text-white", checkIdle: "border-slate-400 text-transparent", title: "text-slate-950", summary: "text-slate-700" },
  profile: { card: "rounded-[1.65rem] border-amber-400 bg-slate-900 shadow-md hover:border-amber-300", active: "border-amber-300 bg-slate-900 ring-2 ring-amber-300/60 shadow-lg", mark: "rounded-xl border border-amber-200 bg-amber-300 text-slate-950", check: "border-amber-200 bg-amber-300 text-slate-950", checkIdle: "border-slate-200 text-transparent", title: "text-white", summary: "text-slate-100" },
} as const;

function formatPreviewEtb(value: string, locale: string): string {
  const amount = Number(value);
  if (!value || !Number.isFinite(amount)) return "ETB —";
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency: "ETB", maximumFractionDigits: 2 }).format(amount);
  } catch {
    return `ETB ${amount.toFixed(2)}`;
  }
}

const hospitalityItemFields = [
  { section: "variants", key: "capacity", label: "Capacity", placeholder: "Guests, seats, or attendees" },
  { section: "variants", key: "unitType", label: "Bed / unit type", placeholder: "King bed, twin room, meeting room" },
  { section: "variants", key: "area", label: "Size / area", placeholder: "Room area, venue size, or unit dimensions" },
  { section: "variants", key: "rateUnit", label: "Rate unit", placeholder: "Per night, per session, per event" },
  { section: "slots", key: "amenities", label: "Amenity tags · comma separated", placeholder: "Wi-Fi, breakfast, accessible entry" },
  { section: "slots", key: "bookingNote", label: "Availability / booking note", placeholder: "Availability or booking details for guests" },
] as const;

type SaveResponse = ApiErrorEnvelope & {
  code?: string;
  stage?: string;
  requestId?: string;
  error?: NonNullable<ApiErrorEnvelope["error"]> & { stage?: string; diagnosticCode?: string; requestId?: string };
  data?: { id: string; title: string; shortCode: string; slug?: string | null; destinationType: string };
  redirectUrl?: string;
  qrImageDataUrl?: string;
};

type RequestDiagnostics = { status?: number; code?: string; diagnosticCode?: string; stage?: string; requestId?: string };
const CREATE_DRAFT_STORAGE_KEY = "faidatech:qr-wizard:create-draft:v1";

const beautyProfileFields = ["socialProfiles", "socialMainPage", "socialLinks", "customSocialLinks", "messagingProfiles", "messagingMainPage", "messagingLinks", "customMessagingLinks"] as const;

function preserveBeautyProfileHydration(form: WizardForm, payload: unknown): WizardForm {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return form;
  const raw = payload as Record<string, unknown>;
  const sectorId = typeof raw.sectorId === "string" ? raw.sectorId : form.menuSectorId;
  if (!sectorId || !(sectorId in remainingSectorConfigs) || !sectorShellLabels(sectorId as RemainingSectorId, form.branding.brandName || form.title).beauty) return form;
  const settingsKey = sectorSettingsKey(sectorId as RemainingSectorId) ?? "cafe";
  let persisted: Record<string, unknown> | null = null;
  const visit = (value: unknown, depth: number) => {
    if (!value || typeof value !== "object" || Array.isArray(value) || depth > 6) return;
    const record = value as Record<string, unknown>;
    if (beautyProfileFields.some((field) => Object.prototype.hasOwnProperty.call(record, field))) persisted = record;
    for (const [key, child] of Object.entries(record)) {
      if (key === settingsKey && child && typeof child === "object" && !Array.isArray(child)) visit(child, depth + 1);
      else if (child && typeof child === "object") visit(child, depth + 1);
    }
  };
  visit(raw, 0);
  if (!persisted) return form;
  const profilePatch: Record<string, unknown> = {};
  for (const field of beautyProfileFields) if (Object.prototype.hasOwnProperty.call(persisted, field)) profilePatch[field] = persisted[field];
  const currentSettings = (form as unknown as Record<string, unknown>)[settingsKey];
  return { ...form, [settingsKey]: { ...(currentSettings && typeof currentSettings === "object" ? currentSettings : {}), ...profilePatch } } as WizardForm;
}

function preserveRetailLinkHydration(form: WizardForm, payload: unknown): WizardForm {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return form;
  const raw = payload as Record<string, unknown>;
  const sectorId = typeof raw.sectorId === "string" ? raw.sectorId : form.menuSectorId;
  if (!sectorId || !(sectorId in remainingSectorConfigs) || !sectorShellLabels(sectorId as RemainingSectorId, form.branding.brandName || form.title).retail) return form;
  const settingsKey = sectorSettingsKey(sectorId as RemainingSectorId) ?? "cafe";
  const linkFields = ["socialProfiles", "socialMainPage", "socialLinks", "customSocialLinks"] as const;
  let persisted: Record<string, unknown> | null = null;
  const visit = (value: unknown, depth: number) => {
    if (!value || typeof value !== "object" || Array.isArray(value) || depth > 6) return;
    const record = value as Record<string, unknown>;
    if (linkFields.some((field) => Object.prototype.hasOwnProperty.call(record, field))) persisted = record;
    for (const [key, child] of Object.entries(record)) {
      if (key === settingsKey && child && typeof child === "object" && !Array.isArray(child)) visit(child, depth + 1);
      else if (child && typeof child === "object") visit(child, depth + 1);
    }
  };
  visit(raw, 0);
  if (!persisted) return form;

  const currentSettings = (form as unknown as Record<string, unknown>)[settingsKey];
  const hydratedSettings = { ...(currentSettings && typeof currentSettings === "object" ? currentSettings : {}) } as Record<string, unknown>;
  for (const field of linkFields) {
    if (!Object.prototype.hasOwnProperty.call(persisted, field)) continue;
    const saved = persisted[field];
    const current = hydratedSettings[field];
    if (field === "socialProfiles" || field === "socialMainPage") {
      const savedMap = saved && typeof saved === "object" && !Array.isArray(saved) ? saved as Record<string, unknown> : {};
      const currentMap = current && typeof current === "object" && !Array.isArray(current) ? current as Record<string, unknown> : {};
      const merged = { ...savedMap, ...currentMap };
      for (const [key, value] of Object.entries(savedMap)) {
        if (currentMap[key] === undefined || (field === "socialProfiles" && currentMap[key] === "" && value) || (field === "socialMainPage" && currentMap[key] === false && value === true)) merged[key] = value;
      }
      if (Object.keys(merged).length) hydratedSettings[field] = merged;
      continue;
    }
    const savedRows = Array.isArray(saved) ? saved : [];
    if ((!Array.isArray(current) || current.length === 0) && savedRows.length) hydratedSettings[field] = savedRows;
  }
  return { ...form, [settingsKey]: hydratedSettings } as WizardForm;
}

function preserveHospitalitySocialHydration(form: WizardForm, payload: unknown): WizardForm {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return form;
  const raw = payload as Record<string, unknown>;
  const sectorId = typeof raw.sectorId === "string" ? raw.sectorId : form.menuSectorId;
  if (!sectorId || !(sectorId in remainingSectorConfigs) || !sectorShellLabels(sectorId as RemainingSectorId, form.branding.brandName || form.title).hospitality) return form;

  const experience = raw.hotelResortExperience && typeof raw.hotelResortExperience === "object" && !Array.isArray(raw.hotelResortExperience)
    ? raw.hotelResortExperience as Record<string, unknown>
    : {};
  const contact = experience.contact && typeof experience.contact === "object" && !Array.isArray(experience.contact)
    ? experience.contact as Record<string, unknown>
    : {};
  const settingsKey = sectorSettingsKey(sectorId as RemainingSectorId) ?? "cafe";
  const currentSettings = (form as unknown as Record<string, unknown>)[settingsKey];
  const hydratedSettings = { ...(currentSettings && typeof currentSettings === "object" ? currentSettings : {}) } as Record<string, unknown>;
  const linkFields = ["socialProfiles", "socialMainPage", "socialLinks", "customSocialLinks"] as const;

  for (const field of linkFields) {
    const saved = Object.prototype.hasOwnProperty.call(raw, field) ? raw[field] : contact[field];
    if (saved === undefined) continue;
    const current = hydratedSettings[field];
    if (field === "socialProfiles" || field === "socialMainPage") {
      const savedMap = saved && typeof saved === "object" && !Array.isArray(saved) ? saved as Record<string, unknown> : {};
      const currentMap = current && typeof current === "object" && !Array.isArray(current) ? current as Record<string, unknown> : {};
      hydratedSettings[field] = { ...currentMap, ...savedMap };
    } else if (Array.isArray(saved)) {
      hydratedSettings[field] = saved;
    }
  }

  return { ...form, [settingsKey]: hydratedSettings } as WizardForm;
}

function preserveSocialMessagingHydration(form: WizardForm, payload: unknown): WizardForm {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return form;
  const raw = payload as Record<string, unknown>;
  const sectorId = typeof raw.sectorId === "string" ? raw.sectorId : form.menuSectorId;
  if (!sectorId || !(sectorId in remainingSectorConfigs)) return form;
  const settingsKey = sectorSettingsKey(sectorId as RemainingSectorId) ?? "cafe";
  const fields = ["socialProfiles", "socialMainPage", "socialLinks", "customSocialLinks", "messagingProfiles", "messagingMainPage", "messagingLinks", "customMessagingLinks"] as const;
  const sources: Record<string, unknown>[] = [];
  const visit = (value: unknown, depth: number) => {
    if (!value || typeof value !== "object" || Array.isArray(value) || depth > 7) return;
    const record = value as Record<string, unknown>;
    if (fields.some((field) => Object.prototype.hasOwnProperty.call(record, field))) sources.push(record);
    Object.values(record).forEach((child) => { if (child && typeof child === "object") visit(child, depth + 1); });
  };
  visit(raw, 0);
  if (!sources.length) return form;

  const current = (form as unknown as Record<string, unknown>)[settingsKey];
  const hydrated = { ...(current && typeof current === "object" && !Array.isArray(current) ? current as Record<string, unknown> : {}) };
  for (const field of ["socialProfiles", "messagingProfiles"] as const) {
    const saved: Record<string, unknown> = {};
    for (const source of [...sources].reverse()) {
      const value = source[field];
      if (!value || typeof value !== "object" || Array.isArray(value)) continue;
      for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
        if (typeof entry === "string" && entry.trim()) saved[key] = entry;
        else if (typeof entry !== "string") saved[key] = entry;
      }
    }
    const currentMap = hydrated[field] && typeof hydrated[field] === "object" && !Array.isArray(hydrated[field]) ? hydrated[field] as Record<string, unknown> : {};
    if (Object.keys(saved).length) hydrated[field] = { ...currentMap, ...saved };
  }
  for (const field of ["socialMainPage", "messagingMainPage"] as const) {
    const saved: Record<string, unknown> = {};
    for (const source of [...sources].reverse()) {
      const value = source[field];
      if (!value || typeof value !== "object" || Array.isArray(value)) continue;
      for (const [key, entry] of Object.entries(value as Record<string, unknown>)) if (typeof entry === "boolean") saved[key] = entry;
    }
    const currentMap = hydrated[field] && typeof hydrated[field] === "object" && !Array.isArray(hydrated[field]) ? hydrated[field] as Record<string, unknown> : {};
    if (Object.keys(saved).length) hydrated[field] = { ...currentMap, ...saved };
  }
  for (const field of ["socialLinks", "customSocialLinks", "messagingLinks", "customMessagingLinks"] as const) {
    const saved = sources.map((source) => source[field]).find((value) => Array.isArray(value) && value.length) as unknown[] | undefined;
    if (saved) hydrated[field] = saved;
  }
  return { ...form, [settingsKey]: hydrated } as WizardForm;
}

function SectorVisitorPreview({ form, title, description, brandName }: { form: WizardForm; title: string; description: string; brandName: string }) {
  const localizedEntries = Object.entries(form.localizedContent).flatMap(([code, content]) => {
    if (!content) return [];
    const fields = [
      ["Title", content.title],
      ["Brand name", content.displayName],
      ["Description", content.description],
      ["Summary", content.summary],
      ["Body", content.body],
      ["Button label", content.buttonLabel],
    ].filter((entry): entry is [string, string] => typeof entry[1] === "string" && Boolean(entry[1].trim()));
    return fields.length ? [{ code, fields }] : [];
  });
  const previewPayload = buildDestinationPayload(form) as Parameters<typeof SectorProfileExperience>[0]["payload"];

  return <div className="w-full space-y-3">
    <header className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex min-w-0 items-center gap-3">
        {form.branding.logoUrl ? <img src={form.branding.logoUrl} alt="" className="h-10 w-10 shrink-0 rounded-xl border border-slate-100 bg-white object-contain p-1" /> : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xs font-black" style={{ backgroundColor: form.branding.accentColor, color: getReadableTextColor(form.branding.accentColor) }}>{brandName.slice(0, 1).toUpperCase()}</span>}
        <div className="min-w-0"><p className="truncate text-xs font-bold text-faida-navy">{brandName}</p><p className="mt-0.5 break-words text-sm font-semibold text-slate-700">{title}</p></div>
      </div>
      {description ? <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-5 text-faida-slate">{description}</p> : null}
    </header>
    <div className="pointer-events-none">
      <SectorProfileExperience payload={previewPayload} shortCode="preview" previewMode />
    </div>
    {localizedEntries.length ? <section className="rounded-2xl border border-violet-100 bg-violet-50/60 p-3">
      <h3 className="text-xs font-bold text-violet-950">Localized visitor text</h3>
      <div className="mt-2 space-y-3">{localizedEntries.map(({ code, fields }) => <div key={code} className="rounded-xl bg-white p-3">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-violet-800">{localeMetadata[code as keyof typeof localeMetadata]?.nativeName ?? code}</p>
        {fields.map(([label, value]) => <p key={label} className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-slate-700"><span className="font-semibold">{label}: </span>{value}</p>)}
      </div>)}</div>
    </section> : null}
  </div>;
}

function MobilePreview({ form, publicPath }: { form: WizardForm; publicPath: string }) {
  const { locale, t } = useI18n();
  const purpose = form.purpose;
  const isRestaurantPreview = purpose === "MENU" && form.menuSectorId === "restaurant-dining";
  const isCafePreview = purpose === "MENU" && form.menuSectorId === "cafe-coffee-shop";
  const isBakeryPreview = purpose === "MENU" && form.menuSectorId === "bakery-pastry";
  const isFastFoodPreview = purpose === "MENU" && form.menuSectorId === "fast-food-takeaway";
  const isJuicePreview = purpose === "MENU" && form.menuSectorId === "juice-bar-smoothie";
  const isLoungePreview = purpose === "MENU" && form.menuSectorId === "lounge-bar-wine";
  const isCateringPreview = purpose === "MENU" && form.menuSectorId === "catering-event-food";
  const remainingSectorPreviewId = purpose === "MENU" && form.menuSectorId && form.menuSectorId in remainingSectorConfigs ? (form.menuSectorId as RemainingSectorId) : null;
  const isCompactServicePreview = Boolean(remainingSectorPreviewId && sectorShellLabels(remainingSectorPreviewId, form.branding.brandName || form.title).services);
  const isCafeLikePreview = isCafePreview || isBakeryPreview || isFastFoodPreview || isJuicePreview || isLoungePreview || isCateringPreview || Boolean(remainingSectorPreviewId);
  const isCleanMenuPreview = isRestaurantPreview || isCafeLikePreview;
  const purposeCard = purposeCards.find((card) => card.id === purpose);
  const label = purposeCard ? t(purposeCard.titleKey) : t("preview.selectPurpose");
  const copy = localizedOverride(form.localizedContent, locale);
  const title = localizedText(copy.title, form.title.trim() || t("preview.defaultTitle"));
  const brandName = localizedText(copy.displayName, form.branding.brandName.trim() || t("preview.defaultBrand"));
  const description = localizedText(copy.description, form.description);
  const landingSummary = localizedText(copy.summary, form.landing.summary || form.landing.body || t("preview.story"));
  const landingBody = localizedText(copy.body, form.landing.body);
  const buttonLabel = localizedText(copy.buttonLabel, form.landing.buttonLabel);
  const accent = form.branding.accentColor;
  const accentText = getReadableTextColor(accent);
  const vcardName = form.vcard.fullName.trim() || `${form.vcard.firstName} ${form.vcard.lastName}`.trim();
  const vcardInitials = (vcardName || title).split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.slice(0, 1)).join("").toUpperCase();
  const vcardPhone = form.vcard.phone.trim();
  const vcardEmail = form.vcard.email.trim();
  const vcardWebsite = form.vcard.website.trim();
  const vcardWorkingHours = form.vcard.workingHours.trim();
  const presetSocialLinks = vCardSocialPresets.flatMap((preset) => {
    const url = normalizeVCardSocialUrl(preset, form.vcard.socialProfiles[preset]);
    return url ? [{ platform: vCardSocialLabels[preset], label: vCardSocialLabels[preset], url }] : [];
  });
  const vcardSocialLinks = [...presetSocialLinks, ...form.socialLinks.filter((link) => link.label.trim() && link.url.trim())].filter((link) => link.label.trim() && link.url.trim());
  const vcardPortfolioItems = form.vcard.portfolioItems.filter((item) => item.imageUrl.trim() && item.caption.trim()).slice(0, 15);
  const vcardMapHref = form.vcard.locationMapUrl.trim() || (form.vcard.location.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(form.vcard.location)}` : "");
  const isVcardSidePlacement = form.vcard.profileImagePlacement === "left" || form.vcard.profileImagePlacement === "right";
  const vcardHasContactData = Boolean(vcardName || vcardPhone || form.vcard.jobTitle || form.vcard.organization || form.vcard.shortBio || vcardEmail || vcardWebsite || vcardWorkingHours || form.vcard.location.trim() || form.vcard.locationMapUrl.trim() || vcardSocialLinks.length || form.vcard.verificationImages.some((image) => image.imageUrl.trim()) || vcardPortfolioItems.length);
  const vcardShape = form.vcard.profileImageShape;
  const vcardShapeClass = vcardShape === "circle" || vcardShape === "doubleCircle" ? "rounded-full" : vcardShape === "squircle" ? "rounded-[35%]" : vcardShape === "arch" ? "rounded-t-[50%] rounded-b-[12%]" : vcardShape === "roundedSquare" ? "rounded-[22%]" : vcardShape === "pill" ? "rounded-full" : "rounded-none";
  const vcardShapeClip = vcardShape === "octagon"
    ? "polygon(30% 2%,70% 2%,98% 30%,98% 70%,70% 98%,30% 98%,2% 70%,2% 30%)"
    : vcardShape === "diamond" ? "polygon(50% 2%,96% 50%,50% 98%,4% 50%)"
      : vcardShape === "hexagon" ? "polygon(25% 2%,75% 2%,98% 50%,75% 98%,25% 98%,2% 50%)" : undefined;
  const vcardAvatar = (size: string, pillSize: string) => form.branding.logoUrl || vcardInitials ? <span className={`grid shrink-0 place-items-center overflow-hidden border border-white/70 bg-white font-black text-faida-navy shadow-sm ${vcardShapeClass} ${vcardShape === "doubleCircle" ? "border-4 border-double p-1" : ""} ${vcardShape === "pill" ? pillSize : size}`} style={{ clipPath: vcardShapeClip, borderColor: accent, boxShadow: vcardShape === "doubleCircle" ? `0 0 0 2px ${form.vcard.surfaceBackground}, 0 0 0 4px ${accent}` : undefined }}>
    {form.branding.logoUrl ? <img src={form.branding.logoUrl} alt="" className="h-full w-full object-cover object-center" /> : vcardInitials}
  </span> : null;

  return (
    <aside className={`flex min-h-0 flex-col overflow-hidden ${isCleanMenuPreview ? "border-0 bg-transparent p-0 shadow-none lg:h-full lg:max-h-full" : "rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5 max-h-[70dvh] lg:max-h-[calc(100dvh-7rem)]"}`}>
      {isCompactServicePreview ? <style jsx global>{`
        [data-service-preview-density="true"] #cafe-preview article > button > div:nth-child(2) > p:nth-of-type(1) {
          font-size: 8px !important;
          line-height: 1.25 !important;
          overflow-wrap: anywhere;
        }
        [data-service-preview-density="true"] #cafe-preview article > button > div:nth-child(2) > div:last-child {
          max-height: none !important;
          gap: 3px !important;
          overflow: visible !important;
        }
        [data-service-preview-density="true"] #cafe-preview article > button > div:nth-child(2) > div:last-child > span {
          max-width: 100%;
          padding: 2px 5px !important;
          font-size: 7px !important;
          line-height: 1.15 !important;
          white-space: normal;
          overflow-wrap: anywhere;
        }
      `}</style> : null}
      <div className={isCleanMenuPreview ? "hidden" : "flex items-center justify-between"}><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-faida-teal">{t("preview.live")}</p><p className="mt-1 text-xs text-faida-slate">{t("preview.updates")}</p></div><span className="grid h-8 w-8 place-items-center rounded-xl bg-slate-100 text-xs font-bold text-faida-slate">↗</span></div>
      <div role="region" aria-label={t("preview.live")} tabIndex={0} data-service-preview-density={isCompactServicePreview ? "true" : undefined} className={`min-h-0 flex-1 overscroll-contain pr-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-faida-teal ${isCleanMenuPreview ? `mt-0 flex items-center justify-center overflow-hidden${isCafeLikePreview ? " py-2" : ""}` : "mt-4 overflow-y-auto"}`}>
      {purpose === "MENU" && remainingSectorPreviewId ? <CafeLivePreview title={form.title} description={form.description} brandName={form.branding.brandName || form.title} logoUrl={form.branding.logoUrl} accentColor={form.branding.accentColor} cafe={(form as unknown as Record<string, import("@/components/dashboard/wizard/sectors").SectorSettings>)[sectorSettingsKey(remainingSectorPreviewId) ?? "cafe"] ?? form.cafe} items={form.menuItems} preview shareUrl={publicPath} shellLabels={sectorShellLabels(remainingSectorPreviewId, form.branding.brandName || form.title)} /> : purpose === "MENU" && form.menuSectorId === "juice-bar-smoothie" ? <CafeLivePreview title={form.title} description={form.description} brandName={form.branding.brandName || form.title} logoUrl={form.branding.logoUrl} accentColor={form.branding.accentColor} cafe={form.juice} items={form.menuItems} preview /> : purpose === "MENU" && form.menuSectorId === "lounge-bar-wine" ? <CafeLivePreview title={form.title} description={form.description} brandName={form.branding.brandName || form.title} logoUrl={form.branding.logoUrl} accentColor={form.branding.accentColor} cafe={form.lounge} items={form.menuItems} preview /> : purpose === "MENU" && form.menuSectorId === "catering-event-food" ? <CafeLivePreview title={form.title} description={form.description} brandName={form.branding.brandName || form.title} logoUrl={form.branding.logoUrl} accentColor={form.branding.accentColor} cafe={form.catering} items={form.menuItems} preview /> : purpose === "MENU" && form.menuSectorId === "bakery-pastry" ? <CafeLivePreview title={form.title} description={form.description} brandName={form.branding.brandName || form.title} logoUrl={form.branding.logoUrl} accentColor={form.branding.accentColor} cafe={form.bakery} items={form.menuItems} preview /> : purpose === "MENU" && form.menuSectorId === "fast-food-takeaway" ? <CafeLivePreview title={form.title} description={form.description} brandName={form.branding.brandName || form.title} logoUrl={form.branding.logoUrl} accentColor={form.branding.accentColor} cafe={form.fastfood} items={form.menuItems} preview /> : purpose === "MENU" && form.menuSectorId === "restaurant-dining" ? <RestaurantLivePreview title={form.title} description={form.description} brandName={form.branding.brandName || form.title} logoUrl={form.branding.logoUrl} accentColor={form.branding.accentColor} restaurant={form.restaurant} items={form.menuItems} preview /> : purpose === "MENU" && form.menuSectorId === "cafe-coffee-shop" ? <CafeLivePreview title={form.title} description={form.description} brandName={form.branding.brandName || form.title} logoUrl={form.branding.logoUrl} accentColor={form.branding.accentColor} cafe={form.cafe} items={form.menuItems} preview /> : purpose === "SECTOR_PROFILE" ? <SectorVisitorPreview form={form} title={title} description={description} brandName={brandName} /> : <div className="mx-auto mt-1 w-full max-w-[292px] rounded-[34px] border-[7px] border-faida-navy bg-faida-navy p-1.5 shadow-xl">
        <div className="dashboard-preview-visitor-canvas overflow-hidden rounded-[25px] bg-[#f7faf9]">
          <div className="flex h-8 items-center justify-center bg-white"><span className="h-1.5 w-14 rounded-full bg-slate-200" /></div>
          <div className="min-h-[410px] px-4 pb-5 pt-4">
            <div className="flex items-center gap-2">{form.branding.logoUrl ? <img src={form.branding.logoUrl} alt="" className="h-7 w-7 rounded-lg border border-slate-100 bg-white object-contain p-0.5" /> : <span className="grid h-7 w-7 place-items-center rounded-lg text-[10px] font-black" style={{ backgroundColor: accent, color: accentText }}>{brandName.slice(0, 1).toUpperCase()}</span>}<span className="max-w-28 truncate text-[10px] font-extrabold text-faida-navy">{brandName}</span><span className="ms-auto max-w-24 truncate text-[9px] text-slate-400">{label}</span></div>
            {description ? <p className="mt-2 line-clamp-2 text-[9px] leading-4 text-faida-slate">{description}</p> : null}
            {purpose === "LANDING_PAGE" ? <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">{form.landing.imageUrl ? <img src={form.landing.imageUrl} alt="" className="h-24 w-full object-cover" /> : <div className="grid h-20 place-items-center text-xs font-bold" style={{ backgroundColor: `${accent}22`, color: "#0F172A" }}>{brandName}</div>}<div className="p-3"><p className="truncate text-sm font-semibold text-faida-navy">{title}</p><p className="mt-1 line-clamp-3 text-[10px] leading-4 text-faida-slate">{landingSummary}</p>{buttonLabel ? <span className="mt-3 inline-flex rounded-lg px-3 py-1.5 text-[9px] font-bold" style={{ backgroundColor: accent, color: accentText }}>{buttonLabel}</span> : null}{landingBody && landingBody !== landingSummary ? <span className="sr-only">{landingBody}</span> : null}</div></div> : null}
            {purpose === "VCARD" ? (
              <div className="mt-5 rounded-2xl p-2" style={{ backgroundColor: form.vcard.pageBackground }}>
                <div className="overflow-hidden rounded-xl border border-black/10 shadow-sm" style={{ backgroundColor: form.vcard.cardBackground, color: form.vcard.textColor }}>
                  <div className="p-3" style={{ backgroundColor: form.vcard.surfaceBackground }}>
                    {form.vcard.profileImagePlacement === "top" ? <div className="relative -mx-3 -mt-3 mb-3 h-24 overflow-hidden">{form.branding.logoUrl ? <img src={form.branding.logoUrl} alt="" className="h-full w-full object-cover object-center" /> : <div className="grid h-full w-full place-items-center text-2xl font-bold" style={{ background: `linear-gradient(135deg, ${accent}, ${form.vcard.surfaceBackground})`, color: accentText }}>{vcardInitials}</div>}</div> : null}
                    {form.vcard.profileImagePlacement === "bannerOverlap" ? (
                      <div className="relative isolate mb-9 -mx-3 -mt-3">
                        <div aria-hidden="true" className="relative z-0 h-14 overflow-hidden rounded-t-xl" style={{ background: `linear-gradient(135deg, ${accent}, ${form.vcard.surfaceBackground})` }}>
                          {form.vcard.bannerImageUrl ? <img src={form.vcard.bannerImageUrl} alt="" className="absolute inset-0 z-0 h-full w-full object-cover object-center" /> : null}
                          <div className="absolute inset-0 z-[1] bg-gradient-to-b from-black/5 via-transparent to-black/10" />
                        </div>
                        <div className={`absolute z-10 -bottom-7 left-1/2 -translate-x-1/2 p-1.5 ${vcardShapeClass}`} style={{ backgroundColor: form.vcard.surfaceBackground, clipPath: vcardShapeClip }}>
                          {vcardAvatar("h-14 w-14", "h-14 w-9")}
                        </div>
                      </div>
                    ) : null}
                    {form.vcard.profileImagePlacement === "center" ? <div className="mb-2 flex justify-center">{vcardAvatar("h-12 w-12", "h-12 w-8")}</div> : null}
                    {isVcardSidePlacement ? (
                      <>
                        <div dir="ltr" className={`mb-3 flex w-full min-w-0 items-start gap-2 ${form.vcard.profileImagePlacement === "right" ? "flex-row-reverse" : ""}`}>
                          {vcardAvatar("h-12 w-12", "h-12 w-8")}
                          <div className="min-w-0 flex-1 text-left">
                            <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: accent }}>{t("preview.businessCard")}</p>
                            {vcardName || title ? <p className="mt-1 whitespace-normal break-normal text-[13px] font-semibold leading-tight">{vcardName || title}</p> : null}
                          </div>
                        </div>
                        <div className="w-full space-y-1 text-left">
                          {form.vcard.jobTitle ? <p className="whitespace-normal break-normal text-[10px]" style={{ color: form.vcard.mutedTextColor }}>{form.vcard.jobTitle}</p> : null}
                          {form.vcard.organization ? <p className="whitespace-normal break-normal text-[10px]" style={{ color: form.vcard.mutedTextColor }}>{form.vcard.organization}</p> : null}
                          {form.vcard.location.trim() || form.vcard.locationMapUrl.trim() ? <p className="break-words text-[9px] leading-3" style={{ color: form.vcard.mutedTextColor }}>{form.vcard.location.trim() || "View location"}</p> : null}
                          {form.vcard.shortBio ? <p className="whitespace-pre-wrap break-words text-[9px] leading-3.5" style={{ color: form.vcard.mutedTextColor }}>{form.vcard.shortBio}</p> : null}
                        </div>
                      </>
                    ) : (
                      <div className="text-center">
                        <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: accent }}>{t("preview.businessCard")}</p>
                        {vcardName || title ? <p className="mt-1 break-words text-sm font-semibold">{vcardName || title}</p> : null}
                        {form.vcard.jobTitle ? <p className="mt-1 break-words text-[10px]" style={{ color: form.vcard.mutedTextColor }}>{form.vcard.jobTitle}</p> : null}
                        {form.vcard.organization ? <p className="mt-0.5 break-words text-[10px]" style={{ color: form.vcard.mutedTextColor }}>{form.vcard.organization}</p> : null}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2 p-3">
                    {form.vcard.shortBio && !isVcardSidePlacement ? <p className="whitespace-pre-wrap text-[10px] leading-4">{form.vcard.shortBio}</p> : null}
                    {vcardWorkingHours ? <div className="rounded-lg border px-2.5 py-2 shadow-sm" style={{ borderColor: `${accent}44`, backgroundColor: form.vcard.surfaceBackground }}><p className="text-[8px] font-bold uppercase tracking-wide" style={{ color: accent }}>Working days & hours</p><p className="mt-0.5 whitespace-pre-line break-words text-[9px] leading-3.5" style={{ color: form.vcard.mutedTextColor }}>{vcardWorkingHours}</p></div> : null}
                    {vcardPhone ? <div className="flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-[10px] shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-sm" style={{ borderColor: `${accent}55`, backgroundColor: form.vcard.surfaceBackground }}><span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-md border" style={{ borderColor: `${accent}33`, backgroundColor: form.vcard.cardBackground, color: accent }}><VCardIcon name="phone" size={13} /></span><span className="min-w-0 break-words">{vcardPhone}</span></div> : null}
                    {vcardEmail ? <div className="flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-[10px] shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-sm" style={{ borderColor: `${accent}55`, backgroundColor: form.vcard.surfaceBackground }}><span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-md border" style={{ borderColor: `${accent}33`, backgroundColor: form.vcard.cardBackground, color: accent }}><VCardIcon name="email" size={13} /></span><span className="min-w-0 truncate">{vcardEmail}</span></div> : null}
                    {vcardWebsite ? <div className="flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-[10px] shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-sm" style={{ borderColor: `${accent}55`, backgroundColor: form.vcard.surfaceBackground }}><span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-md border" style={{ borderColor: `${accent}33`, backgroundColor: form.vcard.cardBackground, color: accent }}><VCardIcon name="website" size={13} /></span><span className="min-w-0 truncate">{vcardWebsite}</span></div> : null}
                    {vcardMapHref && !isVcardSidePlacement ? <div className="flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-[10px] shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-sm" style={{ borderColor: `${accent}55`, backgroundColor: form.vcard.surfaceBackground, color: form.vcard.mutedTextColor }}><span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-md border" style={{ borderColor: `${accent}33`, backgroundColor: form.vcard.cardBackground, color: accent }}><VCardIcon name="location" size={13} /></span><span className="min-w-0 break-words">{form.vcard.location.trim() || "Open map"}</span></div> : null}
                    {vcardSocialLinks.length ? <div className="flex flex-wrap gap-1.5">{vcardSocialLinks.map((link, index) => <span key={`${link.platform}-${link.url}-${index}`} className="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[8px] font-semibold shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-sm" style={{ borderColor: `${accent}66`, backgroundColor: form.vcard.surfaceBackground, color: form.vcard.textColor }}><span aria-hidden="true" className="grid h-5 w-5 shrink-0 place-items-center rounded-full border" style={{ borderColor: `${accent}33`, backgroundColor: form.vcard.cardBackground, color: accent }}><VCardIcon name={socialIconForPlatform(link.platform)} size={11} /></span><span className="truncate">{link.label.trim() || link.platform.trim()}</span></span>)}</div> : null}
                    {form.vcard.verificationImages.filter((image) => image.imageUrl.trim()).map((image, index) => <figure key={`${image.imageUrl}-${index}`} className="rounded-lg border p-2" style={{ borderColor: `${accent}44`, backgroundColor: form.vcard.surfaceBackground }}><img src={image.imageUrl} alt="" className="mx-auto h-20 w-full rounded-md object-contain object-center" /><figcaption className="mt-1 flex items-center gap-1 text-[8px]" style={{ color: form.vcard.mutedTextColor }}><VCardIcon name="certificate" size={11} />{image.caption || "Verification / credential"}</figcaption></figure>)}
                    {vcardHasContactData ? <div className="rounded-lg border px-3 py-2 text-center text-[9px] font-bold" style={{ borderColor: accent, color: accent }}>Save Contact (.vcf)</div> : null}
                    {vcardPortfolioItems.length ? <div className="pt-1"><p className="mb-2 text-[9px] font-bold">Recent work / portfolio</p><div className="flex gap-2 overflow-x-auto pb-1">{vcardPortfolioItems.map((item, index) => <figure key={`${item.imageUrl}-${index}`} className="w-24 shrink-0 overflow-hidden rounded-lg border" style={{ borderColor: `${accent}44`, backgroundColor: form.vcard.surfaceBackground }}><img src={item.imageUrl} alt="" className="h-16 w-full object-cover object-center" /><figcaption className="px-1.5 py-1 text-[8px] leading-3" style={{ color: form.vcard.mutedTextColor }}>{item.caption}</figcaption></figure>)}</div></div> : null}
                  </div>
                </div>
              </div>
            ) : null}
            {purpose === "MENU" ? (
              <div className="mt-5 space-y-2"><div className="rounded-2xl bg-faida-navy p-4 text-white"><p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: accent }}>{t("preview.todayMenu", { brand: brandName })}</p><p className="mt-1 truncate text-sm font-semibold">{title}</p><p className="mt-2 inline-flex rounded-md bg-white/10 px-2 py-1 text-[9px]">{t("preview.categories")}</p></div>{form.menuItems.slice(0, 2).map((item, index) => <div key={index} className="rounded-xl border border-slate-200 bg-white p-3"><p className="truncate text-[10px] font-semibold text-faida-navy">{item.name || t("preview.menuItem")}</p><p className="mt-1 flex justify-between text-[9px] text-slate-400"><span>{item.category || t("preview.category")}</span><span className="font-bold" style={{ color: accent }}>{formatPreviewEtb(item.priceETB, localeMetadata[locale].formattingLocale)}</span></p></div>)}</div>
            ) : null}
            {purpose === "TOURISM_AUDIO" ? (
              <div className="mt-5 rounded-2xl bg-faida-navy p-4 text-white"><p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: accent }}>{t("preview.audioGuide", { brand: brandName })}</p><p className="mt-1 text-sm font-semibold">{title}</p><div className="mt-3 flex flex-wrap gap-1">{Object.entries(form.audioLinks).filter(([, link]) => link.trim()).map(([code]) => <span key={code} className="rounded-full px-2 py-1 text-[8px]" style={{ backgroundColor: accent, color: accentText }}>{localeMetadata[code as keyof typeof localeMetadata].nativeName}</span>)}</div><div className="mt-4 rounded-xl bg-white/10 p-3"><span className="block text-lg" style={{ color: accent }}>▶</span><span className="mt-1 block text-[9px] text-slate-300">{Object.values(form.audioLinks).some(Boolean) ? t("preview.audioLinked") : t("preview.addAudio")}</span></div><p className="mt-3 truncate text-[9px] text-slate-300">{form.gps.latitude || t("field.latitude")}, {form.gps.longitude || t("field.longitude")}</p></div>
            ) : null}
            {purpose === "PDF" ? <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-xs font-black text-rose-700">PDF</span><p className="mt-4 line-clamp-2 text-sm font-semibold text-faida-navy">{title}</p><p className="mt-1 truncate text-[10px] text-faida-slate">{form.pdf.fileName || t("preview.documentFileName")}</p><div className="mt-4 rounded-lg px-3 py-2 text-center text-[10px] font-bold" style={{ backgroundColor: accent, color: accentText }}>{t("preview.openDocument")}</div></div> : null}
            {purpose === "LOCAL_PAYMENTS" ? <div className="mt-5 rounded-2xl bg-faida-navy p-4 text-white"><span className="grid h-10 w-10 place-items-center rounded-xl text-xl" style={{ backgroundColor: accent, color: accentText }}>↗</span><p className="mt-4 text-sm font-semibold">{title}</p><p className="mt-1 break-all text-[9px] text-slate-300">{form.paymentUrl || t("preview.checkoutUrl")}</p><div className="mt-4 rounded-xl px-3 py-2.5 text-center text-[10px] font-bold" style={{ backgroundColor: accent, color: accentText }}>{t("preview.continuePayment")}</div></div> : null}
            {!purpose ? <div className="mt-5 grid min-h-[260px] place-items-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 text-center"><div><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-xl font-bold text-faida-green">QR</span><p className="mt-4 text-xs font-semibold text-faida-navy">{t("preview.selectPurpose")}</p><p className="mt-1 text-[10px] leading-5 text-faida-slate">{t("preview.visitorAppears")}</p></div></div> : null}
          </div>
          <div className="flex h-6 items-center justify-center bg-white"><span className="h-1 w-16 rounded-full bg-slate-300" /></div>
        </div>
      </div>}
      </div>
    </aside>
  );
}

function Field({ label, value, onChange, placeholder, type = "text", required = false }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; type?: string; required?: boolean }) {
  return <label className="block text-sm font-semibold text-slate-700"><span>{label}{required ? <span className="ml-1 text-rose-600">*</span> : null}</span><input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-normal text-faida-navy outline-none transition placeholder:text-slate-400 focus:border-faida-teal focus:ring-4 focus:ring-teal-50" /></label>;
}

export default function QRCodeWizard() {
  const { t, direction, locale } = useI18n();
  const previousLocale = useRef(locale);
  useEffect(() => {
    const wasLocale = previousLocale.current;
    previousLocale.current = locale;
    if (locale !== "en" || wasLocale === "en") return;

    const hostname = window.location.hostname;
    const labels = hostname.split(".").filter(Boolean);
    const rootDomain = labels.length > 1 ? labels.slice(-2).join(".") : "";
    const domains = new Set([hostname, rootDomain].filter(Boolean));
    document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax";
    domains.forEach((domain) => {
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}; SameSite=Lax`;
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.${domain}; SameSite=Lax`;
    });
    try {
      window.localStorage.setItem("faidatech.locale", "en");
    } catch {
      // English remains selected for the current page even if storage is unavailable.
    }
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
    const translator = document.querySelector<HTMLSelectElement>(".goog-te-combo");
    if (translator) {
      translator.value = "";
      translator.dispatchEvent(new Event("change", { bubbles: true }));
    }
    window.location.reload();
  }, [locale]);
  const [form, setForm] = useState<WizardForm>(emptyWizardForm);
  const [slugDraft, setSlugDraft] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [slugCheck, setSlugCheck] = useState<{ available: boolean; reserved: boolean; suggestions: string[] } | null>(null);
  const [slugCheckPending, setSlugCheckPending] = useState(false);
  const [slugCheckUnavailable, setSlugCheckUnavailable] = useState(false);
  const [step, setStep] = useState(0);
  const [menuSectorPickerOpen, setMenuSectorPickerOpen] = useState(false);
  const hospitalityEditorRef = useRef<HTMLDivElement | null>(null);
  const builderHostRef = useRef<HTMLDivElement | null>(null);
  const [builderSlugHost, setBuilderSlugHost] = useState<HTMLElement | null>(null);
  const [hospitalityItemHosts, setHospitalityItemHosts] = useState<HTMLElement[]>([]);
  const updateHospitalityField = (itemIndex: number, field: typeof hospitalityItemFields[number], value: string) => {
    const values = [...new Set(value.split(",").map((entry) => entry.trim()).filter(Boolean))];
    setForm((current) => ({ ...current, menuItems: current.menuItems.map((item, index) => index !== itemIndex ? item : {
      ...item,
      dynamicAttributes: {
        ...item.dynamicAttributes,
        [field.section]: { ...item.dynamicAttributes?.[field.section], [field.key]: values },
      },
    }) }));
  };
  const [sectorPickerDomain, setSectorPickerDomain] = useState<BusinessDomainId | "ALL">("ALL");
  const [sectorSearch, setSectorSearch] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [routeModeResolved, setRouteModeResolved] = useState(false);
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveRetrying, setSaveRetrying] = useState(false);
  const savingRef = useRef(false);
  const createDraftReadyRef = useRef(false);
  const saveRetryingRef = useRef(false);
  const [publishProgress, setPublishProgress] = useState<{ percentage: number; label: string } | null>(null);
  const publishTimerRef = useRef<number | null>(null);
  useEffect(() => () => { if (publishTimerRef.current) window.clearInterval(publishTimerRef.current); }, []);
  const [error, setErrorText] = useState("");
  const [errorDiagnostics, setErrorDiagnostics] = useState<RequestDiagnostics | null>(null);
  const [retryErrorAction, setRetryErrorAction] = useState<"load" | "save" | null>(null);
  const [editLoadRetry, setEditLoadRetry] = useState(0);
  const [success, setSuccess] = useState<SaveResponse | null>(null);
  const [showPublicPreview, setShowPublicPreview] = useState(false);
  const [preferredExportFormat, setPreferredExportFormat] = useState<QrExportFormatPreference>("png");

  function setError(message: string) {
    setErrorText(message);
    setErrorDiagnostics(null);
    setRetryErrorAction(null);
  }

  function clearRequestError() {
    setError("");
  }

  useEffect(() => {
    if (slugManuallyEdited) return;
    setSlugDraft(normalizePublicSlug(form.branding.brandName || form.title));
    setSlugCheck(null);
    setSlugCheckUnavailable(false);
  }, [form.branding.brandName, form.title, slugManuallyEdited]);

  useEffect(() => {
    const slug = normalizePublicSlug(slugDraft);
    if (!slug) {
      setSlugCheck(null);
      setSlugCheckPending(false);
      setSlugCheckUnavailable(false);
      return;
    }
    const controller = new AbortController();
    let active = true;
    setSlugCheckPending(true);
    setSlugCheckUnavailable(false);
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ slug });
      if (editId) params.set("excludeId", editId);
      void (async () => {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            const response = await fetch(`/api/qrcodes/slug-check?${params}`, { cache: "no-store", signal: controller.signal });
            const body = await response.json().catch(() => ({})) as { data?: { available: boolean; reserved: boolean; suggestions: string[] }; error?: { code?: string } };
            if (response.ok && body.data) {
              if (active) setSlugCheck(body.data);
              return;
            }
            const retryable = response.status === 503 && ["database_temporarily_unavailable", "database_unavailable"].includes(body.error?.code ?? "");
            if (retryable && attempt === 0) {
              await new Promise((resolve) => window.setTimeout(resolve, 250 + Math.floor(Math.random() * 120)));
              continue;
            }
            if (active) {
              setSlugCheck(null);
              setSlugCheckUnavailable(retryable || response.status >= 500);
            }
            return;
          } catch {
            if (!active || controller.signal.aborted) return;
            if (attempt === 0) {
              await new Promise((resolve) => window.setTimeout(resolve, 250 + Math.floor(Math.random() * 120)));
              continue;
            }
            if (active) {
              setSlugCheck(null);
              setSlugCheckUnavailable(true);
            }
          }
        }
      })().finally(() => { if (active) setSlugCheckPending(false); });
    }, 300);
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [slugDraft, editId]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedEdit = params.get("edit")?.trim() || null;
    const qrDefaults = readDashboardPreferences().qr;
    setEditId(requestedEdit);
    setRouteModeResolved(true);
    setPreferredExportFormat(qrDefaults.exportFormat);
    if (!requestedEdit) setForm((current) => ({
      ...current,
      ...(params.get("pillar") === "profiles" ? { purpose: "SECTOR_PROFILE" as const } : {}),
      branding: { ...current.branding, qrForeground: qrDefaults.moduleColor },
      profile: {
        ...current.profile,
        qrPageBackground: qrDefaults.pageBackground,
        qrEyeColor: qrDefaults.eyeColor,
        qrFrame: qrDefaults.frame,
        qrDots: qrDefaults.modules,
        qrLogoPlacement: qrDefaults.logoPlacement,
      },
    }));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("edit")?.trim() || editId) {
      createDraftReadyRef.current = true;
      return;
    }
    try {
      const saved = window.localStorage.getItem(CREATE_DRAFT_STORAGE_KEY);
      if (saved) {
        const draft = JSON.parse(saved) as { savedAt?: number; form?: unknown; slugDraft?: unknown; slugManuallyEdited?: unknown; step?: unknown; menuSectorPickerOpen?: unknown };
        if (typeof draft.savedAt === "number" && Date.now() - draft.savedAt > 30 * 24 * 60 * 60 * 1000) {
          window.localStorage.removeItem(CREATE_DRAFT_STORAGE_KEY);
        } else if (draft.form && typeof draft.form === "object") {
          const restored = normalizeWizardForm(draft.form);
          if (restored && typeof restored === "object") setForm(restored);
          if (typeof draft.slugDraft === "string") setSlugDraft(draft.slugDraft);
          setSlugManuallyEdited(draft.slugManuallyEdited === true || Boolean(draft.slugDraft));
          if (typeof draft.step === "number" && Number.isInteger(draft.step)) setStep(Math.max(0, Math.min(2, draft.step)));
          if (typeof draft.menuSectorPickerOpen === "boolean") setMenuSectorPickerOpen(draft.menuSectorPickerOpen);
          if (typeof draft.step === "number" && draft.step > 0) setShowPublicPreview(true);
        }
      }
    } catch {
      // Draft restore is best-effort; a malformed or unavailable localStorage must not block the wizard.
    }
    createDraftReadyRef.current = true;
  }, [editId]);

  useEffect(() => {
    if (!createDraftReadyRef.current || editId || success || loadingRecord) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(CREATE_DRAFT_STORAGE_KEY, JSON.stringify({ version: 1, savedAt: Date.now(), form, slugDraft, slugManuallyEdited, step, menuSectorPickerOpen }));
      } catch {
        // Storage quotas/private mode may prevent saving; in-memory form state remains authoritative.
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [form, slugDraft, slugManuallyEdited, step, menuSectorPickerOpen, editId, success, loadingRecord]);

  useEffect(() => {
    if (!editId) return;
    let active = true;
    setLoadingRecord(true);
    clearRequestError();
    void (async () => {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const response = await fetch(`/api/qrcodes/${encodeURIComponent(editId)}`, { cache: "no-store" });
          const body = (await response.json().catch(() => ({}))) as SaveResponse & { data?: { id: string; title: string; description: string | null; destinationType: string; payload: unknown; slug?: string | null } };
          if (!response.ok || !body.data || typeof body.data.id !== "string" || typeof body.data.destinationType !== "string" || typeof body.data.title !== "string") {
            if (response.status === 503 && attempt === 0) {
              await new Promise((resolve) => window.setTimeout(resolve, 350 + Math.floor(Math.random() * 150)));
              continue;
            }
            if (active) {
              setError(localizedApiError(body, "error.couldNotLoadQrForEdit", t));
              if (response.status === 503) {
                const diagnostics = { code: body.code ?? body.error?.diagnosticCode ?? body.error?.code, stage: body.stage ?? body.error?.stage, requestId: body.requestId ?? body.error?.requestId };
                setErrorDiagnostics(Object.values(diagnostics).some(Boolean) ? diagnostics : null);
              }
              setRetryErrorAction("load");
            }
            return;
          }
          if (active) {
            const normalizedForm = normalizeWizardForm(formFromRecord(body.data.destinationType, body.data.payload, body.data.title, body.data.description));
            if (!normalizedForm || typeof normalizedForm !== "object") {
              setError(localizedApiError(body, "error.couldNotLoadQrForEdit", t));
              setRetryErrorAction("load");
              return;
            }
            const nextForm = preserveSocialMessagingHydration(preserveHospitalitySocialHydration(preserveRetailLinkHydration(preserveBeautyProfileHydration(normalizedForm, body.data.payload), body.data.payload), body.data.payload), body.data.payload);
            setForm(nextForm);
            setSlugDraft(body.data.slug ?? "");
            setSlugManuallyEdited(Boolean(body.data.slug));
            const loadedPayload = body.data.payload && typeof body.data.payload === "object" ? body.data.payload as Record<string, unknown> : {};
            const loadedSectorId = typeof loadedPayload.sectorId === "string" ? loadedPayload.sectorId : nextForm.menuSectorId;
            const loadedBeauty = typeof loadedSectorId === "string" && loadedSectorId in remainingSectorConfigs && sectorShellLabels(loadedSectorId as RemainingSectorId, nextForm.branding.brandName || nextForm.title).beauty;
            if (body.data.destinationType === "MENU" && (loadedPayload.sectorId === "restaurant-dining" || loadedBeauty)) setShowPublicPreview(true);
            setStep(1);
          }
          return;
        } catch {
          if (active) {
            setError(t("error.couldNotLoadQrForEdit"));
            setRetryErrorAction("load");
          }
          return;
        }
      }
    })().finally(() => { if (active) setLoadingRecord(false); });
    return () => { active = false; };
  }, [editId, editLoadRetry]);

  const selectedPurpose = purposeCards.find((card) => card.id === form.purpose);

  const isRestaurantDining = form.purpose === "MENU" && form.menuSectorId === "restaurant-dining";
  const isCafe = form.purpose === "MENU" && (form.menuSectorId === "cafe-coffee-shop" || form.menuSectorId === "bakery-pastry" || form.menuSectorId === "fast-food-takeaway" || form.menuSectorId === "juice-bar-smoothie" || form.menuSectorId === "lounge-bar-wine" || form.menuSectorId === "catering-event-food" || Boolean(form.menuSectorId && form.menuSectorId in remainingSectorConfigs));
  const isHospitalitySector = form.purpose === "MENU" && Boolean(form.menuSectorId && form.menuSectorId in remainingSectorConfigs && sectorShellLabels(form.menuSectorId as RemainingSectorId, form.branding.brandName || form.title).hospitality);
  useEffect(() => {
    if (loadingRecord || (!isRestaurantDining && !isCafe)) { setBuilderSlugHost((current) => current ? null : current); return; }
    const root = builderHostRef.current;
    if (!root) { setBuilderSlugHost((current) => current ? null : current); return; }
    const syncSlugHost = () => {
      const heading = Array.from(root.querySelectorAll<HTMLElement>("h1, h2, h3, h4"))
        .find((element) => element.textContent?.trim() === "Final checklist");
      const host = heading?.closest<HTMLElement>("section") ?? null;
      setBuilderSlugHost((current) => current === host ? current : host);
    };
    syncSlugHost();
    const observer = new MutationObserver(syncSlugHost);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [isRestaurantDining, isCafe, form.menuSectorId, loadingRecord]);
  useEffect(() => {
    if (!isHospitalitySector) { setHospitalityItemHosts((current) => current.length ? [] : current); return; }
    const root = hospitalityEditorRef.current;
    if (!root) { setHospitalityItemHosts((current) => current.length ? [] : current); return; }
    const syncHosts = () => {
      const hosts = Array.from(root.querySelectorAll<HTMLElement>("article"))
        .filter((article) => Array.from(article.querySelectorAll("button")).some((button) => button.textContent?.trim().startsWith("Remove item")))
        .slice(0, form.menuItems.length);
      setHospitalityItemHosts((current) => current.length === hosts.length && current.every((host, index) => host === hosts[index]) ? current : hosts);
    };
    syncHosts();
    const observer = new MutationObserver(syncHosts);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [isHospitalitySector, form.menuItems.length, form.menuSectorId, loadingRecord, step]);
  function continueStep() {
    setError("");
    if (step === 0) {
      if (!form.purpose) return setError(t("validation.choosePurpose"));
      if (form.purpose === "MENU" && (menuSectorPickerOpen || !form.menuSectorId)) {
        setMenuSectorPickerOpen(true);
        return;
      }
      setStep(1);
      setShowPublicPreview(true);
    } else if (step === 1) {
      const issue = validateWizardForm(form);
      if (issue) return setError(`${t(issue.key)} Field: ${issue.field}.`);
      setStep(2);
    }
  }

  async function saveQrCode() {
    if (savingRef.current) return;
    const issue = validateWizardForm(form);
    if (issue || !form.purpose) {
      setError(issue ? `${t(issue.key)} Field: ${issue.field}.` : `${t("validation.choosePurpose")} Field: QR details > Destination type.`);
      setStep(1);
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setSaveRetrying(false);
    saveRetryingRef.current = false;
    setPublishProgress({ percentage: 8, label: "Preparing your menu…" });
    if (publishTimerRef.current) window.clearInterval(publishTimerRef.current);
    publishTimerRef.current = window.setInterval(() => {
      setPublishProgress((current) => {
        if (!current || current.percentage >= 90) return current;
        const next = Math.min(90, current.percentage + Math.max(1, Math.round((92 - current.percentage) * 0.08)));
        return { percentage: next, label: saveRetryingRef.current ? "Reconnecting… retrying your saved changes." : next < 45 ? "Saving logo & colors…" : next < 75 ? "Generating your QR code…" : "Almost done…" };
      });
    }, 180);
    clearRequestError();
    let surfacedDiagnostics: RequestDiagnostics | null = null;
    try {
      const payload = buildDestinationPayload(form);
      const destinationType = destinationForPurpose(form.purpose);
      const method = editId ? "PATCH" : "POST";
      const saveUrl = editId ? `/api/qrcodes/${encodeURIComponent(editId)}` : "/api/qrcodes";
      const requestBody = JSON.stringify({
        title: form.title.trim(),
        description: form.description.trim() || null,
        destinationType,
        payload,
        slug: slugDraft.trim() || null,
      });
      const maxAttempts = editId ? 2 : 1;
      let published = false;

      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        if (attempt > 0) {
          saveRetryingRef.current = true;
          setSaveRetrying(true);
          setPublishProgress((current) => ({ percentage: Math.max(current?.percentage ?? 8, 25), label: "Reconnecting… retrying your saved changes." }));
        }
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 30000);
        let response: Response;
        try {
          response = await fetch(saveUrl, {
            method,
            headers: { "Content-Type": "application/json" },
            body: requestBody,
            signal: controller.signal,
          });
        } catch (reason) {
          if (editId && attempt === 0) {
            await new Promise((resolve) => window.setTimeout(resolve, 350 + Math.floor(Math.random() * 150)));
            continue;
          }
          if (reason instanceof DOMException && reason.name === "AbortError") {
            throw new Error("The request timed out. Your changes are still in the form; retry saving when your connection is stable.");
          }
          throw reason;
        } finally {
          window.clearTimeout(timeout);
        }

        const body = (await response.json().catch(() => ({}))) as SaveResponse;
        if (!response.ok) {
          const serverMessage = body.error?.message?.trim();
          const retryableEditFailure = Boolean(editId) && response.status === 503;
          const apiCode = body.error?.code ?? body.code;
          const diagnostics: RequestDiagnostics = {
            status: response.status,
            code: apiCode,
            diagnosticCode: body.error?.diagnosticCode ?? (body.code && body.code !== apiCode ? body.code : undefined),
            stage: body.stage ?? body.error?.stage,
            requestId: body.requestId ?? body.error?.requestId,
          };
          surfacedDiagnostics = diagnostics;
          if (retryableEditFailure && attempt === 0) {
            await new Promise((resolve) => window.setTimeout(resolve, 350 + Math.floor(Math.random() * 150)));
            continue;
          }
          if (response.status === 402 || body.error?.code === "dynamic_qr_quota_exceeded" || body.error?.code === "storage_quota_exceeded") {
            throw new Error(serverMessage || "Your plan quota has been reached. Upgrade to create more QR codes.");
          }
          throw new Error(serverMessage || localizedApiError(body, "error.couldNotSaveQr", t));
        }
        setPublishProgress({ percentage: 100, label: "Published" });
        setSuccess(body);
        try { window.localStorage.removeItem(CREATE_DRAFT_STORAGE_KEY); } catch { /* Ignore storage access failures after successful publish. */ }
        setStep(3);
        published = true;
        break;
      }
      if (!published) throw new Error(t("error.couldNotSaveQr"));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t("error.couldNotSaveQr"));
      setErrorDiagnostics(surfacedDiagnostics);
      setRetryErrorAction(surfacedDiagnostics && editId ? "save" : null);
    } finally {
      saveRetryingRef.current = false;
      setSaveRetrying(false);
      if (publishTimerRef.current) { window.clearInterval(publishTimerRef.current); publishTimerRef.current = null; }
      setPublishProgress((current) => current && current.percentage >= 100 ? current : null);
      window.setTimeout(() => setPublishProgress(null), 900);
      savingRef.current = false;
      setSaving(false);
    }
  }

  function startOver() {
    try { window.localStorage.removeItem(CREATE_DRAFT_STORAGE_KEY); } catch { /* Ignore unavailable localStorage. */ }
    setForm(emptyWizardForm());
    setStep(0);
    setMenuSectorPickerOpen(false);
    setSectorPickerDomain("ALL");
    setSectorSearch("");
    setEditId(null);
    setSlugDraft("");
    setSlugManuallyEdited(false);
    setSuccess(null);
    setError("");
    window.history.replaceState({}, "", "/dashboard/create");
  }

  function changeSector() {
    if (editId || form.purpose !== "MENU") return;
    setStep(0);
    setMenuSectorPickerOpen(true);
    setSectorPickerDomain("ALL");
    setSectorSearch("");
    setError("");
    setShowPublicPreview(false);
  }

  function choosePurpose(purpose: WizardPurpose) {
    setError("");
    setForm((current) => ({ ...current, purpose }));
    if (purpose === "MENU") {
      setMenuSectorPickerOpen(true);
      setSectorPickerDomain("ALL");
      setSectorSearch("");
    } else {
      setMenuSectorPickerOpen(false);
    }
  }

  function chooseMenuSector(sector: BusinessSector) {
    const retailAttributes = retailItemAttributeDefaults(sector.id);
    setForm((current) => {
      const keepExistingMenu = current.purpose === "MENU" && Boolean(current.title.trim() || (Array.isArray(current.menuItems) && current.menuItems.some((item) => item.name.trim())));
      return {
        ...current,
        purpose: "MENU",
        menuSectorId: sector.id,
        title: keepExistingMenu && current.title.trim() ? current.title : sector.presetTitle,
        description: keepExistingMenu && current.description.trim() ? current.description : sector.description,
        menuItems: keepExistingMenu ? current.menuItems : [{ name: "", category: sector.presetCategory, categoryDescription: "", priceETB: "", currency: "ETB", description: "", imageUrl: "", imageUrls: [], isAvailable: true, dietaryTags: [], ...(retailAttributes ? { dynamicAttributes: retailAttributes } : {}) }],
      };
    });
    setError("");
    setMenuSectorPickerOpen(false);
    setStep(1);
  }

  const normalizedSectorSearch = sectorSearch.trim().toLowerCase();
  const filteredBusinessSectors = businessSectors.filter((sector) => {
    const matchesDomain = sectorPickerDomain === "ALL" || sector.domainId === sectorPickerDomain;
    if (!matchesDomain) return false;
    if (!normalizedSectorSearch) return true;
    const domain = businessDomains.find((item) => item.id === sector.domainId);
    const searchContent = [
      sector.label,
      sector.description,
      ...sector.searchKeywords,
      domain?.label ?? "",
    ].join(" ").toLowerCase();
    return searchContent.includes(normalizedSectorSearch);
  });

  const qrCode = success?.data;
  const activeSlug = normalizePublicSlug(slugDraft || qrCode?.slug || "");
  const publicPath = activeSlug ? `/${encodeURIComponent(activeSlug)}` : qrCode?.shortCode ? `/r/${encodeURIComponent(qrCode.shortCode)}` : "";
  const sectorMenuBuilder = !loadingRecord && isCafe && form.menuSectorId && form.menuSectorId in remainingSectorConfigs && step < 3
    ? <SectorMenuBuilder publishing={saving} publishProgress={publishProgress} form={form} setFormAction={setForm} onPublish={() => { void saveQrCode(); }} onExit={() => { setStep(0); setMenuSectorPickerOpen(true); setError(""); setShowPublicPreview(false); }} publicPath={publicPath} sectorId={form.menuSectorId as RemainingSectorId} settingsKey={sectorSettingsKey(form.menuSectorId) ?? "cafe"} />
    : null;

  const slugEditor = <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
    <label className="block text-sm font-semibold text-faida-navy" htmlFor="qr-public-slug">Slug / Handle <span className="font-normal text-faida-slate">· optional</span>
      <input id="qr-public-slug" autoComplete="off" maxLength={80} value={slugDraft} onChange={(event) => { setSlugManuallyEdited(true); setSlugCheck(null); setSlugCheckUnavailable(false); setSlugDraft(event.target.value); }} onBlur={() => { const normalized = normalizePublicSlug(slugDraft); if (normalized) setSlugDraft(normalized); }} placeholder={normalizePublicSlug(form.branding.brandName || form.title) || "your-business"} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm font-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
    </label>
    <p className="mt-2 break-all text-xs text-faida-slate">Canonical path: <span className="font-mono font-semibold text-faida-navy">/{activeSlug || "your-handle"}</span>. Existing <span className="font-mono">/r/&lt;code&gt;</span> links remain available.</p>
    <div role="status" aria-live="polite" className="mt-2 text-xs font-semibold">
      {saveRetrying ? <span className="text-sky-800">Reconnecting… retrying your saved changes.</span> : slugDraft.trim() && !normalizePublicSlug(slugDraft) ? <span className="text-rose-700">Enter a valid handle using letters, numbers, and hyphens.</span> : slugCheckPending ? <span className="text-slate-500">Checking handle…</span> : slugCheck?.reserved ? <span className="text-rose-700">Reserved system path.</span> : slugCheck?.available ? <span className="text-emerald-800">Handle is available.</span> : slugCheck ? <span className="text-amber-800">Handle is already in use.</span> : slugCheckUnavailable ? <span className="text-amber-800">Could not check right now. We’ll verify this handle when you save.</span> : null}
    </div>
    {slugCheck && !slugCheck.available && slugCheck.suggestions.length ? <div className="mt-2 flex flex-wrap items-center gap-2"><span className="text-xs text-slate-600">Try:</span>{slugCheck.suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => { setSlugManuallyEdited(true); setSlugCheck(null); setSlugDraft(suggestion); }} className="rounded-full border border-emerald-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-emerald-900 hover:bg-emerald-100">{suggestion}</button>)}</div> : null}
  </div>;

  return (
    <div className="space-y-3">
      <DashboardPageHeading
        eyebrow=""
        title={t(editId ? "wizard.editHeader" : "wizard.createHeader")}
        description={t("wizard.headingDescription")}
        compact
        action={<div className="flex flex-wrap items-center gap-2">
          {routeModeResolved && !editId && form.purpose && step < 3 ? <>
            {form.purpose === "MENU" && form.menuSectorId && !menuSectorPickerOpen ? <button type="button" onClick={changeSector} className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-faida-slate transition hover:border-faida-teal hover:bg-teal-50 hover:text-faida-navy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-100">Change sector</button> : null}
            <button type="button" onClick={startOver} className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-faida-slate transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100">Change purpose / Start fresh</button>
          </> : null}
          <Link href="/dashboard/qrcodes" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-faida-slate transition hover:border-faida-teal hover:bg-teal-50 hover:text-faida-navy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-100">
            <span aria-hidden="true">{direction === "rtl" ? "→" : "←"}</span>{t("shell.backTo", { destination: t("shell.qrLibrary") })}
          </Link>
          {step >= 1 ? <button type="button" aria-label="Toggle Public Visitor Preview" aria-pressed={showPublicPreview} aria-controls="public-visitor-preview" onClick={() => setShowPublicPreview((visible) => !visible)} className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-faida-teal ${showPublicPreview ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-slate-300 bg-white text-faida-navy hover:bg-slate-50"}`}>
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 fill-current"><path d="M10 3.5c-4.35 0-7.8 3.92-9 6.5 1.2 2.58 4.65 6.5 9 6.5s7.8-3.92 9-6.5c-1.2-2.58-4.65-6.5-9-6.5Zm0 10.5a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm0-2a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" /></svg>
            Preview
          </button> : null}
        </div>}
      />

      <div className={`grid items-start gap-5 xl:gap-7 ${showPublicPreview ? "lg:grid-cols-[minmax(0,1fr)_260px] xl:grid-cols-[minmax(0,1fr)_280px]" : "grid-cols-1"}`}>
        <section className={`min-w-0 border-slate-200 bg-white ${menuSectorPickerOpen && step === 0 ? "p-3 sm:p-4" : "p-4 sm:p-6"} ${menuSectorPickerOpen && step === 0 ? "-mx-4 w-[calc(100%+2rem)] rounded-none border-x-0 shadow-none sm:mx-0 sm:w-auto sm:rounded-[24px] sm:border-x sm:shadow-sm" : "rounded-[24px] border shadow-sm"}`}>
          {step < 3 && !isRestaurantDining && !isCafe ? (
            <div className={`flex items-center ${menuSectorPickerOpen && step === 0 ? "mb-3 gap-1.5" : "mb-6 gap-2"}`} aria-label={t("wizard.progress")}>
              {(["wizard.stepPurpose", "wizard.stepDetails", "wizard.stepReview"] as const).map((labelKey, index) => (
                <div key={labelKey} className="flex min-w-0 flex-1 items-center gap-2">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${index <= step ? "bg-faida-green text-faida-navy" : "bg-slate-100 text-slate-400"}`}>{index + 1}</span>
                  <span className={`hidden truncate text-xs font-semibold sm:block ${index === step ? "text-faida-navy" : "text-slate-400"}`}>{t(labelKey)}</span>
                  {index < 2 ? <span className={`h-px flex-1 ${index < step ? "bg-faida-green" : "bg-slate-200"}`} /> : null}
                </div>
              ))}
            </div>
          ) : null}

          {publishProgress ? <div role="status" aria-live="polite" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"><div className="flex items-center justify-between gap-3 text-xs font-semibold text-emerald-900"><span>{publishProgress.label}</span><span>{publishProgress.percentage}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-emerald-100"><div className="h-full rounded-full bg-emerald-500 transition-[width] duration-200 ease-out" style={{ width: `${publishProgress.percentage}%` }} /></div></div> : null}
          {error ? <div role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <p>{error}</p>
            {errorDiagnostics ? <p className="mt-1 text-xs font-medium">{errorDiagnostics.status ? `HTTP ${errorDiagnostics.status}` : null}{errorDiagnostics.code ? ` · Code: ${errorDiagnostics.code}` : null}{errorDiagnostics.diagnosticCode ? ` · Diagnostic: ${errorDiagnostics.diagnosticCode}` : null}{errorDiagnostics.stage ? ` · Stage: ${errorDiagnostics.stage}` : null}{errorDiagnostics.requestId ? ` · Request ID: ${errorDiagnostics.requestId}` : null}</p> : null}
            {retryErrorAction ? <button type="button" disabled={saving || loadingRecord} onClick={() => { if (retryErrorAction === "load") setEditLoadRetry((attempt) => attempt + 1); else void saveQrCode(); }} className="mt-2 rounded-lg border border-amber-700 px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-50">Retry</button> : null}
          </div> : null}
          {loadingRecord ? <div className="py-14 text-center text-sm text-faida-slate">{t("wizard.loadingDetails")}</div> : null}

          <div ref={builderHostRef} className="contents">
            {!loadingRecord && isRestaurantDining && step < 3 ? <RestaurantMenuBuilder publishing={saving} publishProgress={publishProgress} form={form} setFormAction={setForm} onPublish={() => { void saveQrCode(); }} onExit={() => { setStep(0); setMenuSectorPickerOpen(true); setError(""); setShowPublicPreview(false); }} publicPath={publicPath} /> : null}
            {!loadingRecord && isCafe && form.menuSectorId === "cafe-coffee-shop" && step < 3 ? <CafeMenuBuilder publishing={saving} publishProgress={publishProgress} form={form} setFormAction={setForm} onPublish={() => { void saveQrCode(); }} onExit={() => { setStep(0); setMenuSectorPickerOpen(true); setError(""); setShowPublicPreview(false); }} publicPath={publicPath} /> : null}
            {!loadingRecord && isCafe && form.menuSectorId === "bakery-pastry" && step < 3 ? <BakeryMenuBuilder publishing={saving} publishProgress={publishProgress} form={form} setFormAction={setForm} onPublish={() => { void saveQrCode(); }} onExit={() => { setStep(0); setMenuSectorPickerOpen(true); setError(""); setShowPublicPreview(false); }} publicPath={publicPath} /> : null}
            {!loadingRecord && isCafe && form.menuSectorId === "fast-food-takeaway" && step < 3 ? <FastFoodMenuBuilder publishing={saving} publishProgress={publishProgress} form={form} setFormAction={setForm} onPublish={() => { void saveQrCode(); }} onExit={() => { setStep(0); setMenuSectorPickerOpen(true); setError(""); setShowPublicPreview(false); }} publicPath={publicPath} /> : null}
            {!loadingRecord && isCafe && form.menuSectorId === "juice-bar-smoothie" && step < 3 ? <JuiceMenuBuilder publishing={saving} publishProgress={publishProgress} form={form} setFormAction={setForm} onPublish={() => { void saveQrCode(); }} onExit={() => { setStep(0); setMenuSectorPickerOpen(true); setError(""); setShowPublicPreview(false); }} publicPath={publicPath} /> : null}
            {!loadingRecord && isCafe && form.menuSectorId === "lounge-bar-wine" && step < 3 ? <LoungeMenuBuilder publishing={saving} publishProgress={publishProgress} form={form} setFormAction={setForm} onPublish={() => { void saveQrCode(); }} onExit={() => { setStep(0); setMenuSectorPickerOpen(true); setError(""); setShowPublicPreview(false); }} publicPath={publicPath} /> : null}
            {!loadingRecord && isCafe && form.menuSectorId === "catering-event-food" && step < 3 ? <CateringMenuBuilder publishing={saving} publishProgress={publishProgress} form={form} setFormAction={setForm} onPublish={() => { void saveQrCode(); }} onExit={() => { setStep(0); setMenuSectorPickerOpen(true); setError(""); setShowPublicPreview(false); }} publicPath={publicPath} /> : null}
            {isHospitalitySector && sectorMenuBuilder ? <div ref={hospitalityEditorRef} className="contents">{sectorMenuBuilder}</div> : sectorMenuBuilder}
          </div>
          {isHospitalitySector ? hospitalityItemHosts.map((host, itemIndex) => {
            const item = form.menuItems[itemIndex];
            if (!item) return null;
            return createPortal(<section aria-label={`Stay & offering details for ${item.name || `offering ${itemIndex + 1}`}`} className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
              <h4 className="text-xs font-semibold text-stone-800">Stay & offering details <span className="font-normal text-stone-500">· optional</span></h4>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">{hospitalityItemFields.map((field) => <label key={`${field.section}-${field.key}`} className="block text-xs font-semibold text-stone-700">{field.label}<input aria-label={`${field.label} for ${item.name || `offering ${itemIndex + 1}`}`} value={(item.dynamicAttributes?.[field.section]?.[field.key] ?? []).join(", ")} onChange={(event) => updateHospitalityField(itemIndex, field, event.target.value)} placeholder={field.placeholder} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-4 focus:ring-stone-100" /></label>)}</div>
            </section>, host, `hospitality-listing-fields-${itemIndex}`);
          }) : null}
          {!loadingRecord && (isRestaurantDining || isCafe) && builderSlugHost ? createPortal(<div className="mt-4">{slugEditor}</div>, builderSlugHost, "builder-slug-editor") : null}

          {!loadingRecord && step === 0 && !menuSectorPickerOpen ? (
            <div>
              <div className="mb-4"><h2 className="text-lg font-semibold text-faida-navy">{t("wizard.whatCreating")}</h2><p className="mt-1 text-sm text-faida-slate">{t("wizard.purposeDescription")}</p></div>
              <div className="grid gap-3 sm:grid-cols-2">
                {purposeSelectionCards.map((card) => {
                  const active = form.purpose === card.id;
                  const style = purposeSelectionStyles[card.variant];
                  return (
                    <button key={card.id} type="button" onClick={() => { choosePurpose(card.id); if (card.id === "MENU") setShowPublicPreview(false); }} aria-pressed={active} className={`group border p-4 text-start transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-faida-teal ${style.card} ${active ? style.active : ""}`}>
                      <div className="flex items-start justify-between gap-3"><span className={`grid h-10 min-w-10 place-items-center px-2 text-xs font-black ${style.mark}`}>{card.mark}</span><div className="flex items-center gap-2">{card.badge ? <span className="rounded-full border border-amber-200 bg-amber-300 px-2.5 py-1 text-[10px] font-black tracking-[0.12em] text-slate-950 shadow-sm">{card.badge}</span> : null}<span className={`mt-1 grid h-5 w-5 place-items-center rounded-full border text-[10px] ${active ? style.check : style.checkIdle}`}>✓</span></div></div>
                      <h3 className={`mt-4 text-base font-bold ${style.title}`}>{card.title}</h3><p className={`mt-1 text-sm leading-6 ${style.summary}`}>{card.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {!loadingRecord && step === 0 && menuSectorPickerOpen ? (
            <div className="space-y-3">
              <nav aria-label="Breadcrumb" className="-mb-2 flex flex-wrap items-center gap-1.5 text-xs">
                <button type="button" onClick={() => { setMenuSectorPickerOpen(false); setSectorSearch(""); setError(""); }} className="rounded-md text-slate-500 underline-offset-4 transition hover:text-slate-800 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133B5C]">Purposes</button>
                <span aria-hidden="true" className="text-slate-300">/</span>
                <span className="font-semibold text-slate-700">Focused Business / Menu</span>
                <span aria-hidden="true" className="text-slate-300">/</span>
                <span className="text-slate-500">Choose a sector</span>
              </nav>

              <header className="border-b border-slate-100 pb-3">
                <h2 className="text-lg font-semibold tracking-tight text-slate-900">Choose the closest business type</h2>
                <p className="mt-1 max-w-2xl text-sm leading-5 text-slate-600">Choose a sector to get helpful menu defaults. You can edit every detail in the shared form next.</p>
              </header>

              <div className="min-w-0">
                <div className="min-w-0 space-y-3">
                  <label className="relative block">
                    <span className="sr-only">Search sectors</span>
                    <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 fill-none stroke-slate-400 stroke-2"><circle cx="8.8" cy="8.8" r="5.8"/><path d="m13.2 13.2 4 4"/></svg>
                    <input type="search" value={sectorSearch} onChange={(event) => setSectorSearch(event.target.value)} placeholder="Search sectors, services, or keywords" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 ps-10 pe-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#133B5C] focus:ring-4 focus:ring-[#133B5C]/10" />
                  </label>

                  <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]" aria-label="Sector filters">
                    <button type="button" onClick={() => setSectorPickerDomain("ALL")} aria-pressed={sectorPickerDomain === "ALL"} className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133B5C] ${sectorPickerDomain === "ALL" ? "border-[#133B5C] bg-[#133B5C] text-white" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"}`}>All</button>
                    {businessDomains.map((domain) => (
                      <button key={domain.id} type="button" onClick={() => setSectorPickerDomain(domain.id)} aria-pressed={sectorPickerDomain === domain.id} className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133B5C] ${sectorPickerDomain === domain.id ? "border-[#133B5C] bg-[#133B5C] text-white" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"}`}>{domain.label}</button>
                    ))}
                  </div>

                  <p className="text-xs text-slate-500">{filteredBusinessSectors.length} {filteredBusinessSectors.length === 1 ? "sector" : "sectors"}</p>
                  {filteredBusinessSectors.length ? (
                    <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                      {filteredBusinessSectors.map((sector) => {
                        const domain = businessDomains.find((item) => item.id === sector.domainId);
                        return (
                          <button key={sector.id} type="button" onClick={() => { chooseMenuSector(sector); setShowPublicPreview(true); }} className="group min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white text-start shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133B5C]">
                            <div className="relative aspect-[1.2/1] overflow-hidden bg-slate-100 md:aspect-[1.8/1]">
                              {sector.imagePath ? <img src={sector.imagePath} alt="" aria-hidden="true" loading="lazy" decoding="async" onError={(event) => { const image = event.currentTarget; if (image.src.endsWith("/sector-fallback.svg")) image.style.visibility = "hidden"; else image.src = sector.imageFallbackPath; }} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" /> : null}
                              <span className="absolute inset-0 bg-gradient-to-t from-slate-900/10 to-transparent" aria-hidden="true" />
                              {domain ? <span className="absolute start-2 top-2 max-w-[calc(100%-1rem)] truncate rounded-full bg-[#EAF0EC] px-2.5 py-1 text-[10px] font-semibold text-[#3F7A52]">{domain.label}</span> : null}
                            </div>
                            <div className="p-2.5 sm:p-3">
                              <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-slate-900">{sector.label}</h3>
                              <p className="mt-1.5 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">{sector.description}</p>
                              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-slate-700 transition group-hover:text-slate-900">Select<span aria-hidden="true">{direction === "rtl" ? "←" : "→"}</span></span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center text-sm text-slate-600">No matching sectors. Try another search or create a custom business menu.</div>
                  )}
                </div>
              </div>

              <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Need something more flexible?</p>
                  <h3 className="mt-1 text-base font-semibold text-slate-900">{customBusinessSector.label}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{customBusinessSector.description}</p>
                </div>
                <button type="button" onClick={() => { chooseMenuSector(customBusinessSector); setShowPublicPreview(true); }} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#133B5C] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0f304b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133B5C]">
                  <span aria-hidden="true" className="text-lg leading-none">+</span>Create Custom Business / Menu
                </button>
              </section>
            </div>
          ) : null}

          {!loadingRecord && step === 1 && !isRestaurantDining && !isCafe ? (
            <div className="space-y-6">
              <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-faida-teal">{selectedPurpose ? t(selectedPurpose.titleKey) : t("wizard.destinationDetails")}</p><h2 className="mt-1 text-lg font-semibold text-faida-navy">{t("wizard.contentPrompt")}</h2></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t("wizard.qrTitle")} value={form.title} onChange={(value) => setForm({ ...form, title: value })} placeholder={t("wizard.titlePlaceholder")} required />
                <Field label={t("wizard.visitorDescription")} value={form.description} onChange={(value) => setForm({ ...form, description: value })} placeholder={t("wizard.descriptionPlaceholder")} />
              </div>
              <StorageAllowanceIndicator />
              <BrandingEditor form={form} setFormAction={setForm} />
              <PayloadEditor form={form} setFormAction={setForm} />
            </div>
          ) : null}

          {!loadingRecord && step === 2 && !isRestaurantDining && !isCafe ? (
            <div className="space-y-5">
              <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-faida-teal">{t("wizard.readyToPublish")}</p><h2 className="mt-1 text-lg font-semibold text-faida-navy">{t("wizard.reviewTitle")}</h2><p className="mt-1 text-sm text-faida-slate">{t("wizard.reviewDescription")}</p></div>
              {slugEditor}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-faida-slate">{t("wizard.purposeLabel")}</p><p className="mt-1 font-semibold text-faida-navy">{selectedPurpose ? t(selectedPurpose.titleKey) : "—"}</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">{t("wizard.dynamicQr")}</span></div>
                <div className="mt-4 border-t border-slate-200 pt-4"><p className="text-xs font-bold uppercase tracking-widest text-faida-slate">{t("wizard.titleLabel")}</p><p className="mt-1 font-semibold text-faida-navy">{form.title}</p>{form.description ? <p className="mt-1 text-sm leading-6 text-faida-slate">{form.description}</p> : null}</div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-white p-3"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{t("wizard.shortLink")}</p><p className="mt-1 break-all font-mono text-xs text-faida-navy">{activeSlug ? `/${activeSlug}` : "/r/[shortCode]"}</p></div><div className="rounded-xl bg-white p-3"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{t("wizard.qrImage")}</p><p className="mt-1 text-xs text-faida-navy">{t("wizard.exportsAvailable")}</p></div></div>
              </div>
              <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-4 text-sm leading-6 text-teal-950">{t("wizard.externalUrlNote")}</div>
            </div>
          ) : null}

          {!loadingRecord && step === 3 ? (
            <div className="py-4 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-2xl font-black text-faida-green">✓</span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-faida-teal">{editId ? t("wizard.changesSaved") : t("wizard.created")}</p>
              <h2 className="mt-2 text-2xl font-semibold text-faida-navy">{qrCode?.title || form.title}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-faida-slate">{editId ? t("wizard.destinationUpdated") : t("wizard.shortCodeReady")}</p>
              {success?.qrImageDataUrl ? <img src={success.qrImageDataUrl} alt={t("wizard.qrImage")} className="qr-artwork-preserve mx-auto mt-5 h-44 w-44 rounded-2xl border border-slate-200 bg-white p-2" /> : null}
              {publicPath ? <a href={publicPath} target="_blank" rel="noreferrer" className="mx-auto mt-4 block max-w-md break-all rounded-xl bg-slate-50 px-4 py-3 font-mono text-xs text-emerald-900 hover:bg-emerald-50">{typeof window !== "undefined" ? new URL(publicPath, window.location.origin).toString() : publicPath}</a> : null}
              <div className="mt-6 flex flex-wrap justify-center gap-2"><Link href="/dashboard/qrcodes" className="rounded-xl bg-faida-green px-4 py-2.5 text-sm font-bold text-faida-navy">{t("wizard.viewCodes")}</Link>{qrCode?.id ? preferredExportFormat === "svg" ? <><a href={`/api/qrcodes/${qrCode.id}/image?format=svg`} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-faida-navy">{t("common.downloadSvg")}</a><a href={`/api/qrcodes/${qrCode.id}/image?format=png`} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-faida-navy">{t("common.downloadPng")}</a></> : <><a href={`/api/qrcodes/${qrCode.id}/image?format=png`} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-faida-navy">{t("common.downloadPng")}</a><a href={`/api/qrcodes/${qrCode.id}/image?format=svg`} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-faida-navy">{t("common.downloadSvg")}</a></> : null}<button type="button" onClick={startOver} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-faida-slate">{t("wizard.createAnother")}</button></div>
              {isRestaurantDining && qrCode?.id ? <button type="button" onClick={() => window.print()} className="mt-3 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-faida-navy">Print / save as PDF</button> : null}
            </div>
          ) : null}

          {!loadingRecord && step < 3 && !isRestaurantDining && !isCafe ? (
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <button type="button" onClick={() => { setError(""); setStep(Math.max(0, step - 1)); }} disabled={step === 0} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-faida-slate transition hover:bg-slate-50 disabled:invisible">{direction === "rtl" ? "→" : "←"} {t("common.back")}</button>
              {step < 2 ? menuSectorPickerOpen && step === 0 ? null : <button type="button" onClick={continueStep} className="rounded-xl bg-faida-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800">{t("common.continue")} <span aria-hidden="true">{direction === "rtl" ? "←" : "→"}</span></button> : <button type="button" disabled={saving} onClick={() => void saveQrCode()} className="rounded-xl bg-faida-green px-5 py-2.5 text-sm font-bold text-faida-navy transition hover:bg-emerald-300 disabled:cursor-wait disabled:opacity-60">{saving ? t("wizard.saving") : editId ? t("wizard.saveChanges") : t("wizard.createQrAction")}</button>}
            </div>
          ) : null}
        </section>

        <div id="public-visitor-preview" hidden={!showPublicPreview || step < 1} className={`min-w-0 ${isRestaurantDining || isCafe ? "lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] lg:self-start" : "lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start"}`}>
          <MobilePreview form={form} publicPath={publicPath} />
        </div>
      </div>
    </div>
  );
}
