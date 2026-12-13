"use client";

import { useEffect, useRef, useState } from "react";
import type { z } from "zod";
import type { BrandIdentity } from "@/lib/qr/brand";
import {
  landingPagePayloadSchema,
  menuPayloadSchema,
  tourismAudioPayloadSchema,
  sectorProfilePayloadSchema,
  vCardPayloadSchema,
  type destinationTypeSchema,
} from "@/lib/qr/payload-schemas";
import InteractiveMenu from "@/components/qr/InteractiveMenu";
import TourismGuideExperience from "@/components/qr/TourismGuideExperience";
import SectorProfileExperience from "@/components/qr/SectorProfileExperience";
import VCardIcon, { socialIconForPlatform } from "@/components/qr/VCardIcon";
import FaidatechSystemMark from "@/components/qr/FaidatechSystemMark";
import { getReadableTextColor } from "@/lib/qr/brand-presentation";
import { localizedField, localizedOverride, localizedText } from "@/i18n/localized-content";
import { useI18n } from "@/i18n/LocaleProvider";

type DestinationType = z.infer<typeof destinationTypeSchema>;
type VCardPayload = z.infer<typeof vCardPayloadSchema>;
type LandingPayload = z.infer<typeof landingPagePayloadSchema>;
type MenuPayload = z.infer<typeof menuPayloadSchema>;
type TourismPayload = z.infer<typeof tourismAudioPayloadSchema>;
type SectorProfilePayload = z.infer<typeof sectorProfilePayloadSchema>;

type Props = {
  shortCode: string;
  title: string;
  destinationType: DestinationType;
  payload: unknown;
  showcaseItemId?: string;
};

type RecentVCardEntry = {
  shortCode: string;
  name: string;
  role: string;
  url: string;
  timestamp: string;
};

const RECENT_VCARDS_STORAGE_KEY = "faidatech:recent-vcards";
const MAX_RECENT_VCARDS = 12;

function brandPalette(branding?: BrandIdentity) {
  const accent = branding?.accentColor ?? "#10B981";
  return { accent, accentText: getReadableTextColor(accent) };
}

function useRecyclingStrip(speed = 15) {
  const ref = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ pointerId: number; startX: number; scrollLeft: number } | null>(null);
  const resumeTimer = useRef<number | null>(null);
  const [paused, setPaused] = useState(false);

  function pauseForInteraction() {
    setPaused(true);
    if (resumeTimer.current !== null) window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPaused(false), 1600);
  }
  function pauseWhileHovered() {
    setPaused(true);
    if (resumeTimer.current !== null) window.clearTimeout(resumeTimer.current);
  }
  function resumeAfterHover() {
    if (resumeTimer.current !== null) window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPaused(false), 700);
  }

  useEffect(() => {
    if (paused) return;
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    let lastTime = 0;
    const tick = (time: number) => {
      if (lastTime && element.scrollWidth > element.clientWidth) {
        const cycleStarts = element.querySelectorAll<HTMLElement>("[data-vcard-cycle-start]");
        const cycleWidth = cycleStarts.length > 1
          ? cycleStarts[1].getBoundingClientRect().left - cycleStarts[0].getBoundingClientRect().left
          : 0;
        if (cycleWidth > 0) {
          element.scrollLeft += Math.min(time - lastTime, 50) * speed / 1000;
          if (element.scrollLeft >= cycleWidth) element.scrollLeft %= cycleWidth;
        }
      }
      lastTime = time;
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [paused, speed]);

  useEffect(() => () => {
    if (resumeTimer.current !== null) window.clearTimeout(resumeTimer.current);
  }, []);

  return {
    ref,
    onMouseEnter: pauseWhileHovered,
    onMouseLeave: resumeAfterHover,
    onWheel: pauseForInteraction,
    onTouchStart: pauseForInteraction,
    onFocus: pauseWhileHovered,
    onBlur: resumeAfterHover,
    onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
      pauseForInteraction();
      if ((event.pointerType !== "mouse" && event.pointerType !== "touch") || (event.pointerType === "mouse" && event.button !== 0)) return;
      drag.current = { pointerId: event.pointerId, startX: event.clientX, scrollLeft: event.currentTarget.scrollLeft };
    },
    onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
      if (event.pointerType === "touch") pauseForInteraction();
      if (!drag.current || drag.current.pointerId !== event.pointerId) return;
      pauseForInteraction();
      event.currentTarget.scrollLeft = drag.current.scrollLeft - (event.clientX - drag.current.startX);
    },
    onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
      if (drag.current?.pointerId === event.pointerId) drag.current = null;
      resumeAfterHover();
    },
    onPointerCancel() { drag.current = null; resumeAfterHover(); },
  };
}

export default function PublicQrExperience({ shortCode, title, destinationType, payload, showcaseItemId }: Props) {
  const { locale, t } = useI18n();
  const [visitorTheme, setVisitorTheme] = useState<"light" | "dark">("light");
  const [entryVisible, setEntryVisible] = useState(() => destinationType === "VCARD" && !showcaseItemId);
  const [entryFading, setEntryFading] = useState(false);
  const [imagePreview, setImagePreview] = useState<{ url: string; title?: string; caption?: string; metadata?: string } | null>(null);
  const [recentVCardEntries, setRecentVCardEntries] = useState<RecentVCardEntry[]>([]);
  const [shareFeedback, setShareFeedback] = useState("");
  const imageCloseRef = useRef<HTMLButtonElement | null>(null);
  const shareFeedbackTimer = useRef<number | null>(null);
  const credentialsStrip = useRecyclingStrip(16);
  const portfolioStrip = useRecyclingStrip(18);
  useEffect(() => {
    const syncTheme = () => setVisitorTheme(document.querySelector(".public-visitor-theme")?.getAttribute("data-public-theme") === "dark" ? "dark" : "light");
    syncTheme();
    const themeRoot = document.querySelector(".public-visitor-theme");
    if (!themeRoot) return;
    const observer = new MutationObserver(syncTheme);
    observer.observe(themeRoot, { attributes: true, attributeFilter: ["data-public-theme"] });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (destinationType !== "VCARD" || showcaseItemId) { setRecentVCardEntries([]); return; }
    const card = payload as VCardPayload;
    const firstName = card.firstName?.trim() ?? "";
    const lastName = card.lastName?.trim() ?? "";
    const name = card.fullName?.trim() || `${firstName} ${lastName}`.trim() || title || "Digital business card";
    const role = card.jobTitle?.trim() || card.organization?.trim() || card.branding?.brandName?.trim() || title || "";
    const url = new URL(`/r/${encodeURIComponent(shortCode)}`, window.location.origin).toString();
    const currentEntry: RecentVCardEntry = { shortCode, name, role, url, timestamp: new Date().toISOString() };
    let previousEntries: RecentVCardEntry[] = [];
    try {
      const parsed: unknown = JSON.parse(window.localStorage.getItem(RECENT_VCARDS_STORAGE_KEY) ?? "[]");
      if (Array.isArray(parsed)) {
        previousEntries = parsed.filter((entry): entry is RecentVCardEntry => Boolean(entry)
          && typeof entry.shortCode === "string" && typeof entry.name === "string"
          && typeof entry.role === "string" && typeof entry.url === "string"
          && typeof entry.timestamp === "string");
      }
    } catch {
      previousEntries = [];
    }
    const nextEntries = [currentEntry, ...previousEntries.filter((entry) => entry.shortCode !== shortCode)].slice(0, MAX_RECENT_VCARDS);
    setRecentVCardEntries(nextEntries);
    try { window.localStorage.setItem(RECENT_VCARDS_STORAGE_KEY, JSON.stringify(nextEntries)); } catch { /* Keep the current visit usable if storage is unavailable. */ }
  }, [destinationType, payload, shortCode, showcaseItemId, title]);
  useEffect(() => {
    if (destinationType !== "VCARD" || showcaseItemId) { setEntryVisible(false); return; }
    const prefersReducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEntryVisible(true);
    setEntryFading(false);
    const fadeTimer = window.setTimeout(() => setEntryFading(true), prefersReducedMotion ? 700 : 3020);
    const hideTimer = window.setTimeout(() => setEntryVisible(false), prefersReducedMotion ? 1100 : 3500);
    return () => { window.clearTimeout(fadeTimer); window.clearTimeout(hideTimer); };
  }, [destinationType, showcaseItemId]);
  useEffect(() => {
    if (!imagePreview) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    imageCloseRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setImagePreview(null); };
    window.addEventListener("keydown", closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", closeOnEscape); };
  }, [imagePreview]);
  useEffect(() => () => {
    if (shareFeedbackTimer.current !== null) window.clearTimeout(shareFeedbackTimer.current);
  }, []);
  if (destinationType === "VCARD") {
    const card = payload as VCardPayload;
    const { accent, accentText } = brandPalette(card.branding);
    const copy = localizedOverride(card.localizedContent, locale);
    const firstName = localizedField(copy, "vcard.firstName", card.firstName ?? "") ?? card.firstName ?? "";
    const lastName = localizedField(copy, "vcard.lastName", card.lastName ?? "") ?? card.lastName ?? "";
    const fullName = localizedField(copy, "vcard.fullName", card.fullName ?? "") || `${firstName} ${lastName}`.trim();
    const displayTitle = localizedText(copy.title, fullName || title);
    const description = localizedField(copy, "vcard.shortBio", card.shortBio ?? "") || localizedText(copy.description, card.description ?? "") || "";
    const organization = localizedField(copy, "vcard.organization", card.organization ?? "") ?? card.organization ?? "";
    const jobTitle = localizedField(copy, "vcard.jobTitle", card.jobTitle ?? "") ?? card.jobTitle ?? "";
    const phone = card.phone?.trim() ?? "";
    const email = card.email?.trim() ?? "";
    const website = card.website?.trim() ?? "";
    const address = localizedField(copy, "vcard.location", card.location ?? "") || localizedField(copy, "vcard.address", card.address ?? "") || card.location || card.address || "";
    const socialLinks = (card.socialLinks ?? []).filter((link) => link.url.trim());
    const locationMapUrl = card.locationMapUrl?.trim() || (address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : "");
    const verificationImages = [
      ...(card.verificationImages ?? []).map((image) => ({ imageUrl: image.imageUrl?.trim() ?? "", caption: image.caption?.trim() ?? "" })),
      ...(card.verificationImageUrl?.trim() && !(card.verificationImages ?? []).some((image) => image.imageUrl === card.verificationImageUrl) ? [{ imageUrl: card.verificationImageUrl.trim(), caption: "" }] : []),
    ].filter((image) => image.imageUrl);
    const portfolioItems = (card.portfolioItems ?? []).filter((item) => item.imageUrl.trim() && item.caption.trim()).slice(0, 15);
    const darkMode = visitorTheme === "dark";
    const pageBackground = darkMode ? "#0B1220" : card.pageBackground ?? "#F1F5F9";
    const cardBackground = darkMode ? "#111827" : card.cardBackground ?? "#FFFFFF";
    const surfaceBackground = darkMode ? "#1F2937" : card.surfaceBackground ?? "#F8FAFC";
    const textColor = darkMode ? "#F8FAFC" : card.textColor ?? "#0F172A";
    const mutedTextColor = darkMode ? "#CBD5E1" : card.mutedTextColor ?? "#475569";
    const imagePlacement = card.profileImagePlacement ?? "center";
    const imageShape = card.profileImageShape ?? "circle";
    const initials = (fullName || title).split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.slice(0, 1)).join("").toUpperCase();
    const shapeClip = imageShape === "hexagon"
      ? "polygon(25% 2%,75% 2%,98% 50%,75% 98%,25% 98%,2% 50%)"
      : imageShape === "octagon"
        ? "polygon(30% 2%,70% 2%,98% 30%,98% 70%,70% 98%,30% 98%,2% 70%,2% 30%)"
        : imageShape === "diamond"
          ? "polygon(50% 2%,96% 50%,50% 98%,4% 50%)"
          : undefined;
    const shapeClass = imageShape === "circle" || imageShape === "doubleCircle" ? "rounded-full" : imageShape === "squircle" ? "rounded-[35%]" : imageShape === "arch" ? "rounded-t-[50%] rounded-b-[12%]" : imageShape === "roundedSquare" ? "rounded-[22%]" : imageShape === "pill" ? "rounded-full" : imageShape === "square" ? "rounded-none" : "rounded-none";
    const avatar = (size: string, pillSize: string) => <div className={`vcard-avatar-entry grid shrink-0 place-items-center overflow-hidden border-2 bg-white font-bold shadow-sm ${shapeClass} ${imageShape === "doubleCircle" ? "border-4 border-double p-1" : ""} ${imageShape === "pill" ? pillSize : size}`} style={{ borderColor: accent, clipPath: shapeClip, boxShadow: imageShape === "doubleCircle" ? `0 0 0 2px ${cardBackground}, 0 0 0 5px ${accent}` : undefined }}>
      {card.branding?.logoUrl ? <img src={card.branding.logoUrl} alt={`${card.branding.brandName || fullName || t("visitor.organization")} ${t("branding.logoPreview")}`} className="h-full w-full object-cover object-center" /> : initials ? <span className="text-xl" style={{ color: accent }}>{initials}</span> : null}
    </div>;
    const hasContactData = Boolean(fullName || phone || jobTitle || organization || description || email || website || address || locationMapUrl || socialLinks.length || verificationImages.length || portfolioItems.length);
    const isSidePlacement = imagePlacement === "left" || imagePlacement === "right";
    const currentCardUrl = () => new URL(`/r/${encodeURIComponent(shortCode)}`, window.location.origin).toString();
    const showShareFeedback = (message: string) => {
      setShareFeedback(message);
      if (shareFeedbackTimer.current !== null) window.clearTimeout(shareFeedbackTimer.current);
      shareFeedbackTimer.current = window.setTimeout(() => setShareFeedback(""), 3200);
    };
    const copyCardLink = async () => {
      const url = currentCardUrl();
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url);
        } else {
          const field = document.createElement("textarea");
          field.value = url;
          field.setAttribute("readonly", "");
          field.style.position = "fixed";
          field.style.opacity = "0";
          document.body.appendChild(field);
          field.select();
          const copied = document.execCommand("copy");
          field.remove();
          if (!copied) throw new Error("Clipboard copy was unavailable.");
        }
        showShareFeedback("Link copied to clipboard.");
      } catch {
        showShareFeedback("Could not copy automatically. You can copy the page address from your browser.");
      }
    };
    const shareCardLink = async () => {
      const url = currentCardUrl();
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({ title: displayTitle || fullName || "Digital business card", url });
          showShareFeedback("Share sheet opened.");
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") return;
        }
      }
      await copyCardLink();
    };
    const heading = <div className={`min-w-0 flex-1 ${isSidePlacement ? "text-left" : "text-center"}`}>
      {card.branding?.brandName ? <p className="mb-2 text-xs font-semibold" style={{ color: mutedTextColor }}>{card.branding.brandName}</p> : null}
      <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: textColor }}>{t("visitor.digitalBusinessCard")}</p>
      <h1 className="mt-2 whitespace-normal break-normal text-2xl font-semibold sm:text-3xl">{displayTitle}</h1>
      {!isSidePlacement && jobTitle ? <p className="mt-1 whitespace-normal break-normal text-sm" style={{ color: mutedTextColor }}>{jobTitle}</p> : null}
      {!isSidePlacement && organization ? <p className="mt-1 whitespace-normal break-normal text-sm" style={{ color: mutedTextColor }}>{organization}</p> : null}
    </div>;
    return (
      <div className={`vcard-public w-full rounded-[32px] p-2 sm:p-4 ${darkMode ? "vcard-public--dark" : ""}`} style={{ backgroundColor: pageBackground }}>
        {entryVisible ? <div className={`vcard-entry-overlay fixed inset-0 z-[70] flex items-center justify-center ${darkMode ? "bg-slate-950 text-white" : "bg-white text-slate-900"}${entryFading ? " vcard-entry-overlay--fading" : ""}`}><div className="px-4 text-center"><FaidatechSystemMark size={152} theme={darkMode ? "dark" : "light"} animate title="FaiDATech" className="h-auto w-[min(84vw,50rem)]" /><span role="status" aria-live="polite" className="sr-only">Opening the current public contact card.</span></div></div> : null}
        <style jsx global>{`.public-visitor-theme[data-public-theme="dark"]:has(.vcard-public){background:#0b1220!important;color:#f8fafc!important}.public-visitor-theme[data-public-theme="dark"]:has(.vcard-public)>header{border-color:#263449!important;background:#111827!important;color:#f8fafc!important}.public-visitor-theme[data-public-theme="dark"]:has(.vcard-public)>header a,.public-visitor-theme[data-public-theme="dark"]:has(.vcard-public)>header button{border-color:#475569!important;background-color:#1f2937!important;color:#e2e8f0!important}.public-visitor-theme[data-public-theme="dark"]:has(.vcard-public) .public-theme-toggle{border-color:#475569;background-color:#1f2937;color:#f8fafc}.public-visitor-theme[data-public-theme="dark"]:has(.vcard-public) .public-theme-toggle-row{color:#f8fafc}.public-visitor-theme[data-public-theme="dark"]:has(.vcard-public)>footer{color:#94a3b8}.vcard-entry-overlay{opacity:1;transition:opacity 480ms cubic-bezier(.4,0,.2,1)}.vcard-entry-overlay--fading{opacity:0;pointer-events:none}.vcard-recycle-strip{scrollbar-width:thin;scroll-behavior:auto;touch-action:pan-y;overscroll-behavior-x:contain}@media(prefers-reduced-motion:reduce){.vcard-entry-overlay{transition:none}.vcard-recycle-strip{scroll-behavior:auto}}`}</style>
        <style jsx>{`@keyframes vcardEntryLogo{0%{opacity:0;transform:translateY(14px) scale(.82)}65%{opacity:1;transform:translateY(0) scale(1.04)}100%{opacity:1;transform:translateY(0) scale(1)}}@keyframes vcardLogoEntry{0%{opacity:0;transform:translateY(10px) scale(.92)}100%{opacity:1;transform:translateY(0) scale(1)}}@keyframes vcardFadeEntry{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}.vcard-entry-logo{animation:vcardEntryLogo 720ms cubic-bezier(.2,.8,.2,1) both}.vcard-avatar-entry{animation:vcardLogoEntry 420ms cubic-bezier(.2,.8,.2,1) both}.vcard-entry{animation:vcardFadeEntry 380ms ease-out both}@media(prefers-reduced-motion:reduce){.vcard-entry-logo,.vcard-avatar-entry,.vcard-entry{animation:none!important}}`}</style>
        <section className="vcard-entry mx-auto max-w-xl overflow-hidden rounded-[28px] border border-black/10 shadow-soft" style={{ backgroundColor: cardBackground, color: textColor }}>
          <header className="p-5 sm:p-8" style={{ backgroundColor: surfaceBackground }}>
            {imagePlacement === "bannerOverlap" ? (
              <div className="relative isolate mb-16 -mx-5 -mt-5 sm:-mx-8 sm:-mt-8">
                <div aria-hidden="true" className="relative z-0 h-40 overflow-hidden sm:h-44" style={{ background: `linear-gradient(135deg, ${accent}, ${darkMode ? "#1F2937" : "#D1FAE5"})` }}>
                  {card.bannerImageUrl ? <img src={card.bannerImageUrl} alt="" className="absolute inset-0 z-0 h-full w-full object-cover object-center" /> : null}
                  <div className="absolute inset-0 z-[1] bg-gradient-to-b from-black/5 via-transparent to-black/10" />
                </div>
                <div className={`absolute z-10 -bottom-12 left-1/2 -translate-x-1/2 p-1.5 ${shapeClass}`} style={{ backgroundColor: surfaceBackground, clipPath: shapeClip }}>
                  {avatar("h-24 w-24 sm:h-28 sm:w-28", "h-24 w-16 sm:h-28 sm:w-20")}
                </div>
              </div>
            ) : null}
            {imagePlacement === "top" ? <div className="relative -mx-5 -mt-5 mb-5 h-40 overflow-hidden sm:-mx-8 sm:-mt-8 sm:h-52">{card.branding?.logoUrl ? <img src={card.branding.logoUrl} alt={`${card.branding.brandName || fullName || t("visitor.organization")} ${t("branding.logoPreview")}`} className="h-full w-full object-cover object-center" /> : <div className="grid h-full w-full place-items-center text-4xl font-bold" style={{ background: `linear-gradient(135deg, ${accent}, ${darkMode ? "#1F2937" : "#D1FAE5"})`, color: accentText }}>{initials}</div>}</div> : null}
            {imagePlacement === "center" ? <div className="mb-4 flex justify-center">{avatar("h-24 w-24", "h-24 w-16")}</div> : null}
            {isSidePlacement ? (
              <>
                <div dir="ltr" className={`mb-4 flex w-full min-w-0 items-start gap-2 sm:gap-4 ${imagePlacement === "right" ? "flex-row-reverse" : ""}`}>
                  {avatar("h-14 w-14 sm:h-20 sm:w-20", "h-14 w-11 sm:h-20 sm:w-14")}
                  {heading}
                </div>
                <div className="w-full space-y-2 text-left">
                  {jobTitle ? <p className="whitespace-normal break-normal text-sm" style={{ color: mutedTextColor }}>{jobTitle}</p> : null}
                  {organization ? <p className="whitespace-normal break-normal text-sm" style={{ color: mutedTextColor }}>{organization}</p> : null}
                  {(address || locationMapUrl) ? <div className="flex w-full min-w-0 items-start gap-1.5 text-xs leading-5" style={{ color: mutedTextColor }}><VCardIcon name="location" size={14} /><span className="min-w-0 flex-1 break-words">{address || "View location"}</span></div> : null}
                  {description ? <p className="whitespace-pre-wrap break-words text-sm leading-5" style={{ color: mutedTextColor }}>{description}</p> : null}
                </div>
              </>
            ) : heading}
          </header>
          <div className="space-y-3 p-5 sm:p-7">
            {description && !isSidePlacement ? <p className="whitespace-pre-wrap break-words text-sm leading-6" style={{ color: textColor }}>{description}</p> : null}
            {phone ? <a href={`tel:${encodeURIComponent(phone)}`} className="flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold" style={{ borderColor: `${accent}55`, backgroundColor: surfaceBackground, color: textColor }}><VCardIcon name="phone" /><span className="min-w-0 break-words">{t("visitor.call")} {phone}</span></a> : null}
            {email ? <a href={`mailto:${encodeURIComponent(email)}`} className="flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold" style={{ borderColor: `${accent}55`, backgroundColor: surfaceBackground, color: textColor }}><VCardIcon name="email" /><span className="min-w-0 break-all">{t("visitor.email")} {email}</span></a> : null}
            {website ? <a href={website} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold" style={{ borderColor: `${accent}55`, backgroundColor: surfaceBackground, color: textColor }}><VCardIcon name="website" /><span className="min-w-0 break-all">{t("visitor.visitWebsite")}</span></a> : null}
            {locationMapUrl && !isSidePlacement ? <a href={locationMapUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold" style={{ backgroundColor: surfaceBackground, color: mutedTextColor }}><VCardIcon name="location" /><span className="min-w-0 break-words">{address || "Open map"}</span></a> : null}
            {socialLinks.length ? <div className="flex flex-wrap gap-2">{socialLinks.map((link, index) => <a key={`${link.platform}-${link.url}`} href={link.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold" style={{ borderColor: `${accent}66`, backgroundColor: surfaceBackground, color: textColor }}><VCardIcon name={socialIconForPlatform(link.platform)} size={15} /><span>{localizedField(copy, `vcard.socialLinks[${index}].label`, link.label || link.platform)}</span></a>)}</div> : null}
            {verificationImages.length ? <section aria-label="Credentials and certificates" className="pt-2">
              <h2 className="mb-3 text-sm font-bold">Credentials & certificates</h2>
              <div ref={credentialsStrip.ref} onMouseEnter={credentialsStrip.onMouseEnter} onMouseLeave={credentialsStrip.onMouseLeave} onWheel={credentialsStrip.onWheel} onTouchStart={credentialsStrip.onTouchStart} onFocus={credentialsStrip.onFocus} onBlur={credentialsStrip.onBlur} onPointerDown={credentialsStrip.onPointerDown} onPointerMove={credentialsStrip.onPointerMove} onPointerUp={credentialsStrip.onPointerUp} onPointerCancel={credentialsStrip.onPointerCancel} tabIndex={0} aria-label="Credentials strip. Hover, focus, drag, or scroll to pause and browse." className="vcard-recycle-strip flex gap-4 overflow-x-auto pb-3">
                {Array.from({ length: 4 }, (_, copyIndex) => verificationImages.map((image, index) => <figure key={`${image.imageUrl}-${copyIndex}-${index}`} data-vcard-cycle-start={index === 0 ? "true" : undefined} className="w-72 shrink-0 overflow-hidden rounded-2xl border shadow-sm sm:w-80" style={{ borderColor: darkMode ? "#475569" : "#CBD5E1", backgroundColor: cardBackground }}>
                  <button type="button" onClick={() => setImagePreview({ url: image.imageUrl, caption: image.caption.trim() || undefined })} aria-label={`View ${image.caption || `credential ${index + 1}`} full screen`} className="block w-full cursor-zoom-in bg-slate-100 p-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-600" style={{ backgroundColor: darkMode ? "#0B1220" : "#F1F5F9" }}><img src={image.imageUrl} alt={image.caption || `Credential ${index + 1}`} loading={copyIndex === 0 ? "eager" : "lazy"} className="aspect-[4/3] w-full rounded-lg object-contain object-center" /></button>
                  <figcaption className="flex min-h-12 items-center gap-2 px-4 py-3 text-sm font-semibold leading-5" style={{ color: textColor }}><VCardIcon name="certificate" size={16} /><span className="line-clamp-2">{image.caption || "Professional credential"}</span></figcaption>
                </figure>))}
              </div>
            </section> : null}
            {hasContactData ? <><a href={`/api/r/${encodeURIComponent(shortCode)}/vcard`} className="block rounded-xl border px-4 py-3 text-center text-sm font-bold transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ borderColor: accent, backgroundColor: cardBackground, color: darkMode ? "#6EE7C8" : accent }} download>Save Contact (.vcf)</a><p className="text-center text-xs leading-5" style={{ color: mutedTextColor }}>If not added automatically, open the downloaded file from Downloads or Contacts.</p></> : null}
            <section aria-label="Share and recover this card" className="space-y-2 rounded-2xl border p-4" style={{ borderColor: `${accent}55`, backgroundColor: surfaceBackground }}>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={shareCardLink} className="rounded-xl px-3 py-2.5 text-sm font-bold transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ backgroundColor: accent, color: accentText }}>Share</button>
                <button type="button" onClick={copyCardLink} className="rounded-xl border px-3 py-2.5 text-sm font-bold transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ borderColor: accent, backgroundColor: cardBackground, color: darkMode ? "#6EE7C8" : accent }}>{shareFeedback === "Link copied to clipboard." ? "Copied!" : "Copy Link"}</button>
              </div>
              {shareFeedback ? <p role="status" aria-live="polite" className="text-center text-xs leading-5" style={{ color: mutedTextColor }}>{shareFeedback}</p> : null}
              <p className="text-center text-xs leading-5" style={{ color: mutedTextColor }}>Tip: Bookmark or Add to Home Screen to find this page again. Recent cards are saved on this device.</p>
            </section>
            {recentVCardEntries.length ? <section aria-labelledby="recent-vcard-heading" className="rounded-2xl border p-4" style={{ borderColor: `${accent}44`, backgroundColor: surfaceBackground }}>
              <h2 id="recent-vcard-heading" className="text-sm font-bold">Recently Viewed Cards</h2>
              <p className="mt-1 text-xs leading-5" style={{ color: mutedTextColor }}>Saved on this device so you can return if you lose a tab.</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {recentVCardEntries.map((entry) => <li key={entry.shortCode}>
                  <a href={entry.url} className="flex min-w-0 items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ borderColor: `${accent}44`, backgroundColor: cardBackground, color: textColor }}>
                    <span className="min-w-0"><span className="block truncate text-sm font-semibold">{entry.name}</span>{entry.role ? <span className="block truncate text-xs" style={{ color: mutedTextColor }}>{entry.role}</span> : null}</span>
                    <time className="shrink-0 text-[10px]" dateTime={entry.timestamp} style={{ color: mutedTextColor }}>{new Date(entry.timestamp).toLocaleDateString()}</time>
                  </a>
                </li>)}
              </ul>
            </section> : null}
            {portfolioItems.length ? <section className="pt-2" aria-label="Recent work / portfolio">
              <h2 className="mb-3 text-sm font-bold">Recent work / portfolio</h2>
              <div ref={portfolioStrip.ref} onMouseEnter={portfolioStrip.onMouseEnter} onMouseLeave={portfolioStrip.onMouseLeave} onWheel={portfolioStrip.onWheel} onTouchStart={portfolioStrip.onTouchStart} onFocus={portfolioStrip.onFocus} onBlur={portfolioStrip.onBlur} onPointerDown={portfolioStrip.onPointerDown} onPointerMove={portfolioStrip.onPointerMove} onPointerUp={portfolioStrip.onPointerUp} onPointerCancel={portfolioStrip.onPointerCancel} tabIndex={0} aria-label="Portfolio strip. Hover, focus, drag, or scroll to pause and browse." className="vcard-recycle-strip flex cursor-grab gap-4 overflow-x-auto pb-3 active:cursor-grabbing">
                {Array.from({ length: 4 }, (_, copyIndex) => portfolioItems.map((item, index) => <figure key={`${item.imageUrl}-${copyIndex}-${index}`} data-vcard-cycle-start={index === 0 ? "true" : undefined} className="w-80 shrink-0 overflow-hidden rounded-2xl border shadow-sm sm:w-96" style={{ borderColor: darkMode ? "#475569" : "#CBD5E1", backgroundColor: cardBackground }}>
                  <button type="button" onClick={() => setImagePreview({ url: item.imageUrl, caption: item.caption.trim() || undefined })} aria-label={`View ${item.caption} full screen`} className="block w-full cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-600"><img src={item.imageUrl} alt={item.caption} loading={copyIndex === 0 ? "eager" : "lazy"} className="h-60 w-full object-cover object-center sm:h-72" /></button>
                  <figcaption className="min-h-14 px-5 py-3 text-sm leading-5" style={{ color: mutedTextColor }}>{item.caption}</figcaption>
                </figure>))}
              </div>
            </section> : null}
          </div>
        </section>
        {imagePreview ? <div role="dialog" aria-modal="true" aria-label={imagePreview.title?.trim() || imagePreview.caption?.trim() || "Image preview"} onClick={() => setImagePreview(null)} className={`vcard-image-lightbox fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-8 ${darkMode ? "bg-slate-950/95" : "bg-slate-900/90"}`}><button ref={imageCloseRef} type="button" onClick={() => setImagePreview(null)} className="absolute right-4 top-4 rounded-full border px-4 py-2 text-sm font-bold shadow-lg" style={{ borderColor: darkMode ? "#475569" : "#CBD5E1", backgroundColor: darkMode ? "#1F2937" : "#FFFFFF", color: darkMode ? "#F8FAFC" : "#0F172A" }}>Close</button><figure className="max-h-full max-w-full text-center" onClick={(event) => event.stopPropagation()}><img src={imagePreview.url} alt={imagePreview.title?.trim() || imagePreview.caption?.trim() || "Image preview"} className="max-h-[82vh] max-w-[94vw] rounded-lg object-contain shadow-2xl" />{imagePreview.title?.trim() ? <h2 className="mt-3 text-center text-base font-bold text-white">{imagePreview.title}</h2> : null}{imagePreview.caption?.trim() ? <figcaption className="mt-2 text-center text-sm font-semibold text-white">{imagePreview.caption}</figcaption> : null}{imagePreview.metadata?.trim() ? <p className="mt-1 text-center text-xs text-slate-200">{imagePreview.metadata}</p> : null}</figure></div> : null}
      </div>
    );
  }

  if (destinationType === "MENU") return <InteractiveMenu payload={payload as MenuPayload} />;
  if (destinationType === "TOURISM_AUDIO") return <TourismGuideExperience payload={payload as TourismPayload} />;
  if (destinationType === "SECTOR_PROFILE") return <SectorProfileExperience payload={payload as SectorProfilePayload} shortCode={shortCode} showcaseItemId={showcaseItemId} />;

  const landing = payload as LandingPayload;
  const { accent, accentText } = brandPalette(landing.branding);
  const copy = localizedOverride(landing.localizedContent, locale);
  const localizedTitle = localizedText(copy.title, landing.title || title);
  const summary = localizedText(copy.summary, landing.summary ?? "");
  const description = localizedText(copy.description, landing.description ?? "");
  const body = localizedText(copy.body, landing.body ?? "");
  const buttonLabel = localizedText(copy.buttonLabel, landing.buttonLabel || t("common.continue"));
  const brandName = localizedText(copy.displayName, landing.branding?.brandName || t("visitor.destinationBrand"));
  return (
    <article className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft">
      {landing.imageUrl ? <img src={landing.imageUrl} alt="" className="h-56 w-full object-cover sm:h-72" /> : null}
      <div className="p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          {landing.branding?.logoUrl ? <img src={landing.branding.logoUrl} alt={`${brandName} ${t("branding.logoPreview")}`} className="h-12 w-12 rounded-xl border border-slate-100 bg-white object-contain p-1" /> : <span className="grid h-12 w-12 place-items-center rounded-xl text-lg font-black" style={{ backgroundColor: accent, color: accentText }}>{(landing.branding?.brandName?.slice(0, 1) || "F").toUpperCase()}</span>}
          <span className="min-w-0"><span className="block text-xs font-semibold text-faida-slate">{brandName}</span><span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.15em]" style={{ color: accent }}>{t("visitor.connectedExperience")}</span></span>
        </div>
        <h1 className="text-2xl font-semibold text-faida-navy sm:text-3xl">{localizedTitle}</h1>
        {summary || description ? <p className="mt-3 text-base leading-7 text-faida-slate">{summary || description}</p> : null}
        {body ? <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-700">{body}</p> : null}
        {landing.buttonUrl ? <a href={landing.buttonUrl} target="_blank" rel="noreferrer" className="mt-6 inline-flex rounded-xl px-5 py-3 text-sm font-bold hover:opacity-90" style={{ backgroundColor: accent, color: accentText }}>{buttonLabel}</a> : null}
      </div>
    </article>
  );
}
