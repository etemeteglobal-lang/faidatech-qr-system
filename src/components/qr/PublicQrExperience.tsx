"use client";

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

function brandPalette(branding?: BrandIdentity) {
  const accent = branding?.accentColor ?? "#10B981";
  return { accent, accentText: getReadableTextColor(accent) };
}

export default function PublicQrExperience({ shortCode, title, destinationType, payload, showcaseItemId }: Props) {
  const { locale, t } = useI18n();
  if (destinationType === "VCARD") {
    const card = payload as VCardPayload;
    const { accent, accentText } = brandPalette(card.branding);
    const copy = localizedOverride(card.localizedContent, locale);
    const firstName = localizedField(copy, "vcard.firstName", card.firstName ?? "") ?? card.firstName ?? "";
    const lastName = localizedField(copy, "vcard.lastName", card.lastName ?? "") ?? card.lastName ?? "";
    const fullName = localizedField(copy, "vcard.fullName", card.fullName ?? "") || `${firstName} ${lastName}`.trim();
    const displayTitle = localizedText(copy.title, fullName || title);
    const localizedShortBio = localizedField(copy, "vcard.shortBio", card.shortBio ?? "");
    const description = localizedShortBio || localizedText(copy.description, card.description ?? "") || "";
    const organization = localizedField(copy, "vcard.organization", card.organization ?? "") ?? card.organization ?? "";
    const jobTitle = localizedField(copy, "vcard.jobTitle", card.jobTitle ?? "") ?? card.jobTitle ?? "";
    const phone = card.phone?.trim() ?? "";
    const email = card.email?.trim() ?? "";
    const website = card.website?.trim() ?? "";
    const localizedLocation = localizedField(copy, "vcard.location", card.location ?? "");
    const localizedAddress = localizedField(copy, "vcard.address", card.address ?? "");
    const address = localizedLocation || localizedAddress || card.location || card.address || "";
    const socialLinks = (card.socialLinks ?? []).filter((link) => link.url.trim());
    const pageBackground = card.pageBackground ?? "#F1F5F9";
    const cardBackground = card.cardBackground ?? "#FFFFFF";
    const surfaceBackground = card.surfaceBackground ?? "#F8FAFC";
    const textColor = card.textColor ?? "#0F172A";
    const mutedTextColor = card.mutedTextColor ?? "#475569";
    const imagePlacement = card.profileImagePlacement ?? "center";
    const imageShape = card.profileImageShape ?? "circle";
    const initials = (fullName || title).split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.slice(0, 1)).join("").toUpperCase();
    const shapeClip = imageShape === "heart"
      ? "polygon(50% 96%, 15% 68%, 3% 49%, 4% 30%, 17% 15%, 34% 14%, 50% 31%, 66% 14%, 83% 15%, 96% 30%, 97% 49%, 85% 68%)"
      : imageShape === "flower"
        ? "polygon(50% 0%, 60% 8%, 75% 0%, 80% 18%, 100% 25%, 88% 42%, 100% 50%, 88% 58%, 100% 75%, 80% 82%, 75% 100%, 60% 92%, 50% 100%, 40% 92%, 25% 100%, 20% 82%, 0% 75%, 12% 58%, 0% 50%, 12% 42%, 0% 25%, 20% 18%, 25% 0%, 40% 8%)"
        : imageShape === "hexagon"
          ? "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)"
          : imageShape === "badge"
            ? "polygon(50% 0%, 92% 18%, 100% 50%, 92% 82%, 50% 100%, 8% 82%, 0% 50%, 8% 18%)"
            : undefined;
    const shapeClass = imageShape === "circle" ? "rounded-full" : imageShape === "square" ? "rounded-none" : imageShape === "rounded" ? "rounded-3xl" : "";
    const avatar = (size: string) => <div className={`grid shrink-0 place-items-center overflow-hidden border-2 bg-white font-bold shadow-sm ${shapeClass} ${size}`} style={{ borderColor: accent, clipPath: shapeClip }}>
      {card.branding?.logoUrl ? <img src={card.branding.logoUrl} alt={`${card.branding.brandName || fullName || t("visitor.organization")} ${t("branding.logoPreview")}`} className="h-full w-full object-cover" /> : initials ? <span className="text-xl" style={{ color: accent }}>{initials}</span> : null}
    </div>;
    const hasAdditionalContact = Boolean(jobTitle || organization || description || email || website || address || socialLinks.length);
    return (
      <div className="w-full rounded-[32px] p-2 sm:p-4" style={{ backgroundColor: pageBackground }}>
        <section className="mx-auto max-w-xl overflow-hidden rounded-[28px] border border-black/10 shadow-soft" style={{ backgroundColor: cardBackground, color: textColor }}>
          <header className="p-5 sm:p-8" style={{ backgroundColor: surfaceBackground }}>
            {imagePlacement === "top" ? <div className="mb-5 flex justify-center">{avatar("h-28 w-28")}</div> : null}
            {imagePlacement === "center" ? <div className="mb-4 flex justify-center">{avatar("h-20 w-20")}</div> : null}
            <div className={`flex items-center gap-4 ${imagePlacement === "left" ? "justify-start text-left" : imagePlacement === "right" ? "justify-between text-left" : "justify-center text-center"}`}>
              {imagePlacement === "left" ? avatar("h-16 w-16") : null}
              <div className={imagePlacement === "left" || imagePlacement === "right" ? "min-w-0 flex-1" : "min-w-0"}>
                {card.branding?.brandName ? <p className="mb-2 text-xs font-semibold" style={{ color: mutedTextColor }}>{card.branding.brandName}</p> : null}
                <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>{t("visitor.digitalBusinessCard")}</p>
                <h1 className="mt-2 break-words text-2xl font-semibold sm:text-3xl">{displayTitle}</h1>
                {jobTitle ? <p className="mt-1 text-sm" style={{ color: mutedTextColor }}>{jobTitle}</p> : null}
                {organization ? <p className="mt-1 text-sm" style={{ color: mutedTextColor }}>{organization}</p> : null}
              </div>
              {imagePlacement === "right" ? avatar("h-16 w-16") : null}
            </div>
          </header>
          <div className="space-y-3 p-5 sm:p-7">
            {description ? <p className="whitespace-pre-wrap text-sm leading-6" style={{ color: textColor }}>{description}</p> : null}
            {phone ? <a href={`tel:${encodeURIComponent(phone)}`} className="block rounded-xl border px-4 py-3 text-sm font-semibold" style={{ borderColor: `${accent}55`, backgroundColor: surfaceBackground, color: textColor }}>{t("visitor.call")} {phone}</a> : null}
            {email ? <a href={`mailto:${encodeURIComponent(email)}`} className="block rounded-xl border px-4 py-3 text-sm font-semibold" style={{ borderColor: `${accent}55`, backgroundColor: surfaceBackground, color: textColor }}>{t("visitor.email")} {email}</a> : null}
            {website ? <a href={website} target="_blank" rel="noreferrer" className="block rounded-xl border px-4 py-3 text-sm font-semibold" style={{ borderColor: `${accent}55`, backgroundColor: surfaceBackground, color: textColor }}>{t("visitor.visitWebsite")}</a> : null}
            {address ? <p className="rounded-xl px-4 py-3 text-sm leading-6" style={{ backgroundColor: surfaceBackground, color: mutedTextColor }}>{address}</p> : null}
            {socialLinks.length ? <div className="flex flex-wrap gap-2">{socialLinks.map((link, index) => <a key={`${link.platform}-${link.url}`} href={link.url} target="_blank" rel="noreferrer" className="rounded-full border px-3 py-1.5 text-xs font-semibold" style={{ borderColor: `${accent}66`, backgroundColor: surfaceBackground, color: textColor }}>{localizedField(copy, `vcard.socialLinks[${index}].label`, link.label || link.platform)}</a>)}</div> : null}
            {phone ? <a href={`/api/r/${encodeURIComponent(shortCode)}/vcard?numberOnly=1`} className="block rounded-xl px-4 py-3.5 text-center text-sm font-extrabold transition hover:opacity-90" style={{ backgroundColor: accent, color: accentText }} download>Save Number</a> : null}
            {hasAdditionalContact ? <a href={`/api/r/${encodeURIComponent(shortCode)}/vcard`} className="block rounded-xl border px-4 py-3 text-center text-sm font-bold transition hover:opacity-90" style={{ borderColor: accent, backgroundColor: cardBackground, color: accent }} download>Save Contact (.vcf)</a> : null}
          </div>
        </section>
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
