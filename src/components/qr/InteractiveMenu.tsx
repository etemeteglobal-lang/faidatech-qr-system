"use client";

import { useState } from "react";
import type { z } from "zod";
import type { menuPayloadSchema } from "@/lib/qr/payload-schemas";
import { localeMetadata } from "@/i18n/registry";
import { localizedField, localizedOverride, localizedText } from "@/i18n/localized-content";
import { useI18n } from "@/i18n/LocaleProvider";
import { getReadableTextColor } from "@/lib/qr/brand-presentation";
import RestaurantLivePreview from "@/components/dashboard/wizard/RestaurantLivePreview";
import { emptyRestaurantSettings } from "@/components/dashboard/wizard/restaurant";
import { emptyCafeSettings } from "@/components/dashboard/wizard/cafe";
import CafeLivePreview from "@/components/dashboard/wizard/CafeLivePreview";
import { remainingSectorConfigs, type RemainingSectorId } from "@/components/dashboard/wizard/sectors";
import { useMenuLikes } from "@/components/dashboard/wizard/useMenuLikes";

type MenuPayload = z.infer<typeof menuPayloadSchema>;

function formatPrice(value: number, locale: string, currency = "ETB"): string {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export default function InteractiveMenu({ payload }: { payload: MenuPayload }) {
  const { locale, t } = useI18n();
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const categories = payload.categories;
  const active = categories[activeCategoryIndex] ?? categories[0];
  const accent = payload.branding?.accentColor ?? "#10B981";
  const accentText = getReadableTextColor(accent);
  const copy = localizedOverride(payload.localizedContent, locale);
  const displayName = localizedText(copy.title, localizedText(copy.displayName, payload.displayName));
  const description = localizedText(copy.description, payload.description ?? "");
  const numberLocale = localeMetadata[locale].formattingLocale;
  const genericLikeKeys = categories.flatMap((category) => category.items.map((item) => JSON.stringify([category.name.trim().toLowerCase(), item.name.trim().toLowerCase(), String(item.priceETB), (item.currency ?? "ETB").toUpperCase()])));
  const { likedItems: genericLikedItems, likeCounts: genericLikeCounts, likesLoaded: genericLikesLoaded, toggleLike: toggleGenericLike } = useMenuLikes(genericLikeKeys, true);
  const bakery = payload.bakeryExperience;
  const fastFood = payload.fastFoodExperience;
  const juice = payload.juiceExperience;
  const lounge = payload.loungeExperience;
  const catering = payload.cateringExperience;
  const beautySalonSpaExp = payload.beautySalonSpaExperience;
  const barbershopGroomingExp = payload.barbershopGroomingExperience;
  const gymFitnessCenterExp = payload.gymFitnessCenterExperience;
  const yogaPilatesStudioExp = payload.yogaPilatesStudioExperience;
  const dentalClinicCareExp = payload.dentalClinicCareExperience;
  const medicalClinicSpecialistExp = payload.medicalClinicSpecialistExperience;
  const pharmacyMedicalSuppliesExp = payload.pharmacyMedicalSuppliesExperience;
  const opticalEyewearShopExp = payload.opticalEyewearShopExperience;
  const boutiqueClothingStoreExp = payload.boutiqueClothingStoreExperience;
  const footwearAccessoriesExp = payload.footwearAccessoriesExperience;
  const electronicsMobileShopExp = payload.electronicsMobileShopExperience;
  const supermarketGroceryExp = payload.supermarketGroceryExperience;
  const cosmeticsPerfumeSkincareExp = payload.cosmeticsPerfumeSkincareExperience;
  const furnitureHomeDecorExp = payload.furnitureHomeDecorExperience;
  const hardwareConstructionExp = payload.hardwareConstructionExperience;
  const bookstoreStationeryGiftsExp = payload.bookstoreStationeryGiftsExperience;
  const jewelryWatchShopExp = payload.jewelryWatchShopExperience;
  const hotelResortExp = payload.hotelResortExperience;
  const guesthouseBnbExp = payload.guesthouseBnbExperience;
  const tourTravelAgencyExp = payload.tourTravelAgencyExperience;
  const carRentalShuttleExp = payload.carRentalShuttleExperience;
  const autoServiceGarageExp = payload.autoServiceGarageExperience;
  const carWashDetailingExp = payload.carWashDetailingExperience;
  const phoneLaptopRepairExp = payload.phoneLaptopRepairExperience;
  const homeMaintenanceExp = payload.homeMaintenanceExperience;
  const cleaningHousekeepingExp = payload.cleaningHousekeepingExperience;
  const printingDesignCopyExp = payload.printingDesignCopyExperience;
  const eventPlannerDecorationExp = payload.eventPlannerDecorationExperience;
  const photographyVideographyExp = payload.photographyVideographyExperience;
  const trainingAcademyTutoringExp = payload.trainingAcademyTutoringExperience;
  const laundryDryCleaningExp = payload.laundryDryCleaningExperience;
  const petCareVeterinaryExp = payload.petCareVeterinaryExperience;
  const customBusinessOtherExp = payload.customBusinessOtherExperience;
  const remainingExp = beautySalonSpaExp ?? barbershopGroomingExp ?? gymFitnessCenterExp ?? yogaPilatesStudioExp ?? dentalClinicCareExp ?? medicalClinicSpecialistExp ?? pharmacyMedicalSuppliesExp ?? opticalEyewearShopExp ?? boutiqueClothingStoreExp ?? footwearAccessoriesExp ?? electronicsMobileShopExp ?? supermarketGroceryExp ?? cosmeticsPerfumeSkincareExp ?? furnitureHomeDecorExp ?? hardwareConstructionExp ?? bookstoreStationeryGiftsExp ?? jewelryWatchShopExp ?? hotelResortExp ?? guesthouseBnbExp ?? tourTravelAgencyExp ?? carRentalShuttleExp ?? autoServiceGarageExp ?? carWashDetailingExp ?? phoneLaptopRepairExp ?? homeMaintenanceExp ?? cleaningHousekeepingExp ?? printingDesignCopyExp ?? eventPlannerDecorationExp ?? photographyVideographyExp ?? trainingAcademyTutoringExp ?? laundryDryCleaningExp ?? petCareVeterinaryExp ?? customBusinessOtherExp;
  const remainingSectorId = ((beautySalonSpaExp ? "beauty-salon-spa" : null) || (barbershopGroomingExp ? "barbershop-grooming" : null) || (gymFitnessCenterExp ? "gym-fitness-center" : null) || (yogaPilatesStudioExp ? "yoga-pilates-studio" : null) || (dentalClinicCareExp ? "dental-clinic-care" : null) || (medicalClinicSpecialistExp ? "medical-clinic-specialist" : null) || (pharmacyMedicalSuppliesExp ? "pharmacy-medical-supplies" : null) || (opticalEyewearShopExp ? "optical-eyewear-shop" : null) || (boutiqueClothingStoreExp ? "boutique-clothing-store" : null) || (footwearAccessoriesExp ? "footwear-accessories" : null) || (electronicsMobileShopExp ? "electronics-mobile-shop" : null) || (supermarketGroceryExp ? "supermarket-grocery" : null) || (cosmeticsPerfumeSkincareExp ? "cosmetics-perfume-skincare" : null) || (furnitureHomeDecorExp ? "furniture-home-decor" : null) || (hardwareConstructionExp ? "hardware-construction" : null) || (bookstoreStationeryGiftsExp ? "bookstore-stationery-gifts" : null) || (jewelryWatchShopExp ? "jewelry-watch-shop" : null) || (hotelResortExp ? "hotel-resort" : null) || (guesthouseBnbExp ? "guesthouse-bnb" : null) || (tourTravelAgencyExp ? "tour-travel-agency" : null) || (carRentalShuttleExp ? "car-rental-shuttle" : null) || (autoServiceGarageExp ? "auto-service-garage" : null) || (carWashDetailingExp ? "car-wash-detailing" : null) || (phoneLaptopRepairExp ? "phone-laptop-repair" : null) || (homeMaintenanceExp ? "home-maintenance" : null) || (cleaningHousekeepingExp ? "cleaning-housekeeping" : null) || (printingDesignCopyExp ? "printing-design-copy" : null) || (eventPlannerDecorationExp ? "event-planner-decoration" : null) || (photographyVideographyExp ? "photography-videography" : null) || (trainingAcademyTutoringExp ? "training-academy-tutoring" : null) || (laundryDryCleaningExp ? "laundry-dry-cleaning" : null) || (petCareVeterinaryExp ? "pet-care-veterinary" : null) || (customBusinessOtherExp ? "custom-business-other" : null)) as RemainingSectorId | null;
  const sectorExperience = bakery ?? fastFood ?? juice ?? lounge ?? catering ?? remainingExp;
  if (sectorExperience) {
    const sectorItems = payload.categories.flatMap((category) => category.items.map((item) => ({ ...item, category: category.name, priceETB: item.priceETB })));
    const sectorCafeSettings = {
      ...emptyCafeSettings(),
      tagline: sectorExperience.tagline ?? "",
      heroImageUrl: sectorExperience.heroImageUrl ?? "",
      vibeTags: sectorExperience.vibeTags,
      hours: sectorExperience.hours ?? "",
      isOpen: sectorExperience.isOpen,
      tableCount: sectorExperience.tableCount === undefined ? "" : String(sectorExperience.tableCount),
      address: sectorExperience.address ?? "",
      contactPhone: sectorExperience.contact?.phone ?? "",
      contactEmail: sectorExperience.contact?.email ?? "",
      socialLinks: sectorExperience.contact?.socialLinks ?? [],
      socialProfiles: sectorExperience.contact?.socialProfiles ?? {},
      socialMainPage: sectorExperience.contact?.socialMainPage ?? {},
      customSocialLinks: sectorExperience.contact?.customSocialLinks ?? [],
      wifiEnabled: sectorExperience.wifi.enabled,
      wifiSsid: sectorExperience.wifi.ssid ?? "",
      wifiPassword: sectorExperience.wifi.password ?? "",
      categoryOrder: sectorExperience.categoryOrder,
      sortMode: sectorExperience.sortMode,
      countryRegion: sectorExperience.countryRegion ?? "ET",
      currency: sectorExperience.currency ?? "ETB",
      moodFilter: sectorExperience.moodFilter ?? "",
      moodFilters: sectorExperience.moodFilters ?? (sectorExperience.moodFilter ? [sectorExperience.moodFilter] : []),
      tableOrderingEnabled: sectorExperience.tableOrdering.enabled,
      tableNumberFrom: sectorExperience.tableOrdering.from === undefined ? "1" : String(sectorExperience.tableOrdering.from),
      tableNumberTo: sectorExperience.tableOrdering.to === undefined ? "24" : String(sectorExperience.tableOrdering.to),
      pickupEnabled: sectorExperience.service.pickup,
      takeawayEnabled: sectorExperience.service.takeaway,
      callBaristaEnabled: sectorExperience.service.callBarista,
      sharedTableEnabled: sectorExperience.sharedTableEnabled === true,
      baristaStatusEnabled: sectorExperience.barista?.enabled === true,
      baristaStatus: sectorExperience.barista?.status ?? "Preparing orders",
      baristaNote: sectorExperience.barista?.note ?? "",
      paymentRegion: sectorExperience.paymentRegion,
      paymentMethods: sectorExperience.paymentMethods.map((method) => ({ ...method, link: method.link ?? "", note: method.note ?? "" })),
      telegramNotifications: sectorExperience.notifications.telegram,
      dashboardSoundNotifications: sectorExperience.notifications.dashboardSound,
      smsNotifications: sectorExperience.notifications.sms,
      brandPrimaryColor: sectorExperience.brandPrimaryColor,
      brandAccentColor: sectorExperience.brandAccentColor,
      brandSurfaceColor: sectorExperience.brandSurfaceColor,
      brandTextColor: sectorExperience.brandTextColor,
      promoBanners: (sectorExperience.promoBanners ?? []).map((banner) => ({ title: banner.title ?? "", text: banner.text ?? "", imageUrl: banner.imageUrl ?? "", link: banner.link ?? "" })),
      communityCards: (sectorExperience.communityCards ?? []).map((card) => ({ title: card.title ?? "", text: card.text ?? "", link: card.link ?? "" })),
      centerLogo: sectorExperience.centerLogo,
      badgeTemplate: sectorExperience.badgeTemplate,
    };
    const remainingConfig = remainingSectorId ? remainingSectorConfigs[remainingSectorId] : null;
    return <CafeLivePreview title={displayName} description={description} brandName={payload.branding?.brandName || displayName} logoUrl={payload.branding?.logoUrl || ""} accentColor={accent} cafe={sectorCafeSettings} items={sectorItems} publicHeroTall={true} {...(remainingConfig ? { shellLabels: { menuLabel: remainingConfig.label, ctaLabel: remainingConfig.ctaLabel, orderLabel: remainingConfig.orderLabel, pickupLabel: remainingConfig.pickupLabel, callLabel: remainingConfig.callLabel, statusLabel: remainingConfig.statusLabel, communityLabel: remainingConfig.communityLabel, menuTitle: remainingConfig.menuTitle, menuEyebrow: remainingConfig.menuEyebrow, contactTitle: `Contact ${payload.branding?.brandName || displayName}`, orderSheetTitle: remainingConfig.orderLabel } } : {})} />;
  }
  const cafe = payload.cafeExperience;
  if (cafe) {
    const cafeItems = payload.categories.flatMap((category) => category.items.map((item) => ({ ...item, category: category.name, priceETB: item.priceETB })));
    const cafeSettings = {
      ...emptyCafeSettings(),
      tagline: cafe.tagline ?? "",
      heroImageUrl: cafe.heroImageUrl ?? "",
      vibeTags: cafe.vibeTags,
      hours: cafe.hours ?? "",
      isOpen: cafe.isOpen,
      tableCount: cafe.tableCount === undefined ? "" : String(cafe.tableCount),
      address: cafe.address ?? "",
      contactPhone: cafe.contact?.phone ?? "",
      contactEmail: cafe.contact?.email ?? "",
      socialLinks: cafe.contact?.socialLinks ?? [],
      socialProfiles: cafe.contact?.socialProfiles ?? {},
      socialMainPage: cafe.contact?.socialMainPage ?? {},
      customSocialLinks: cafe.contact?.customSocialLinks ?? [],
      wifiEnabled: cafe.wifi.enabled,
      wifiSsid: cafe.wifi.ssid ?? "",
      wifiPassword: cafe.wifi.password ?? "",
      categoryOrder: cafe.categoryOrder,
      sortMode: cafe.sortMode,
      countryRegion: cafe.countryRegion ?? "ET",
      currency: cafe.currency ?? "ETB",
      moodFilter: cafe.moodFilter ?? "",
      moodFilters: cafe.moodFilters ?? (cafe.moodFilter ? [cafe.moodFilter] : []),
      tableOrderingEnabled: cafe.tableOrdering.enabled,
      tableNumberFrom: cafe.tableOrdering.from === undefined ? "1" : String(cafe.tableOrdering.from),
      tableNumberTo: cafe.tableOrdering.to === undefined ? "24" : String(cafe.tableOrdering.to),
      pickupEnabled: cafe.service.pickup,
      takeawayEnabled: cafe.service.takeaway,
      callBaristaEnabled: cafe.service.callBarista,
      sharedTableEnabled: cafe.sharedTableEnabled === true,
      baristaStatusEnabled: cafe.barista?.enabled === true,
      baristaStatus: cafe.barista?.status ?? "Preparing orders",
      baristaNote: cafe.barista?.note ?? "",
      paymentRegion: cafe.paymentRegion,
      paymentMethods: cafe.paymentMethods.map((method) => ({ ...method, link: method.link ?? "", note: method.note ?? "" })),
      telegramNotifications: cafe.notifications.telegram,
      dashboardSoundNotifications: cafe.notifications.dashboardSound,
      smsNotifications: cafe.notifications.sms,
      brandPrimaryColor: cafe.brandPrimaryColor,
      brandAccentColor: cafe.brandAccentColor,
      brandSurfaceColor: cafe.brandSurfaceColor,
      brandTextColor: cafe.brandTextColor,
      promoBanners: (cafe.promoBanners ?? []).map((banner) => ({ title: banner.title ?? "", text: banner.text ?? "", imageUrl: banner.imageUrl ?? "", link: banner.link ?? "" })),
      communityCards: (cafe.communityCards ?? []).map((card) => ({ title: card.title ?? "", text: card.text ?? "", link: card.link ?? "" })),
      centerLogo: cafe.centerLogo,
      badgeTemplate: cafe.badgeTemplate,
    };
    return <CafeLivePreview title={displayName} description={description} brandName={payload.branding?.brandName || displayName} logoUrl={payload.branding?.logoUrl || ""} accentColor={accent} cafe={cafeSettings} items={cafeItems} publicHeroTall={true} />;
  }
  const dining = payload.restaurantExperience;
  if (dining) {
    const reservations = dining.reservations;
    const tableOrdering = dining.tableOrdering;
    const restaurant = {
      ...emptyRestaurantSettings(),
      tagline: dining.tagline ?? "",
      heroImageUrl: dining.heroImageUrl ?? "",
      cuisineTags: dining.cuisineTags,
      styleTags: dining.styleTags,
      serviceMode: dining.serviceMode,
      hours: dining.hours ?? "",
      isOpen: dining.isOpen,
      dressCodeNote: dining.dressCodeNote ?? "",
      tableCount: dining.tableCount === undefined ? "" : String(dining.tableCount),
      address: dining.address ?? "",
      contactPhone: dining.contact?.phone ?? reservations.phone ?? "",
      contactEmail: dining.contact?.email ?? "",
      socialLinks: dining.contact?.socialLinks ?? [],
      categoryOrder: dining.categoryOrder,
      reservationsEnabled: reservations.enabled,
      reservationUrl: reservations.url ?? "",
      conciergePhone: reservations.phone ?? "",
      reservationNote: reservations.note ?? "",
      tableOrderingEnabled: tableOrdering.enabled,
      tableNumberFrom: tableOrdering.from === undefined ? "1" : String(tableOrdering.from),
      tableNumberTo: tableOrdering.to === undefined ? "24" : String(tableOrdering.to),
      paymentRegion: dining.paymentRegion,
      paymentMethods: dining.paymentMethods.map((method) => ({ ...method, link: method.link ?? "", note: method.note ?? "" })),
      telegramNotifications: dining.notifications.telegram,
      dashboardSoundNotifications: dining.notifications.dashboardSound,
      smsNotifications: dining.notifications.sms,
      centerLogo: dining.centerLogo,
      badgeTemplate: dining.badgeTemplate,
      brandPresetId: dining.brandPresetId ?? "",
      brandPrimaryColor: dining.brandPrimaryColor ?? "",
      brandAccentColor: dining.brandAccentColor ?? "",
      brandSurfaceColor: dining.brandSurfaceColor ?? "",
      socialProfiles: dining.contact?.socialProfiles ?? {},
      socialMainPage: dining.contact?.socialMainPage ?? {},
      customSocialLinks: dining.contact?.customSocialLinks ?? [],
      brandTextColor: dining.brandTextColor ?? "",
      promoBanners: (dining.promoBanners ?? []).map((banner) => ({
        title: banner.title ?? "",
        text: banner.text ?? "",
        imageUrl: banner.imageUrl ?? "",
        link: banner.link ?? "",
      })),
    };
    const items = payload.categories.flatMap((category) => category.items.map((item) => ({ ...item, category: category.name, priceETB: item.priceETB })));
    return <RestaurantLivePreview title={displayName} description={description} brandName={payload.branding?.brandName || displayName} logoUrl={payload.branding?.logoUrl || ""} accentColor={accent} restaurant={restaurant} items={items} />;
  }

  return (
    <div className="space-y-5">
      <section className="rounded-[28px] bg-faida-navy p-6 text-white shadow-soft sm:p-7">
        <div className="flex items-center gap-3">
          {payload.branding?.logoUrl ? <img src={payload.branding.logoUrl} alt={`${payload.branding.brandName || t("visitor.organization")} ${t("branding.logoPreview")}`} className="h-10 w-10 rounded-xl bg-white object-contain p-1" /> : null}
          <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>{payload.branding?.brandName || t("visitor.todayMenu")}</p>
            <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">{displayName}</h1>
            {description ? <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">{description}</p> : null}
          </div>
        </div>
        {payload.telebirrCheckout ? <a href={payload.telebirrCheckout.checkoutUrl || undefined} aria-disabled={!payload.telebirrCheckout.checkoutUrl} className={`mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold ${payload.telebirrCheckout.checkoutUrl ? "hover:opacity-90" : "cursor-not-allowed bg-white/10 text-slate-300"}`} style={payload.telebirrCheckout.checkoutUrl ? { backgroundColor: accent, color: accentText } : undefined}>
          {t("visitor.payWithTelebirr")}<span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px]">{payload.telebirrCheckout.merchantName}</span>
        </a> : null}
      </section>

      <div className="flex gap-2 overflow-x-auto pb-1" aria-label={t("visitor.menuCategories")}>
        {categories.map((category, index) => {
          const categoryName = localizedField(copy, `menu.categories[${index}].name`, category.name) ?? category.name;
          return <button type="button" key={`${category.name}-${index}`} onClick={() => setActiveCategoryIndex(index)} aria-pressed={activeCategoryIndex === index} className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition ${activeCategoryIndex === index ? "shadow-sm" : "border border-slate-200 bg-white text-faida-slate hover:border-emerald-200"}`} style={activeCategoryIndex === index ? { backgroundColor: accent, color: accentText } : undefined}>{categoryName}</button>;
        })}
      </div>

      {active ? <section aria-live="polite">
        {localizedField(copy, `menu.categories[${activeCategoryIndex}].description`, active.description) ? <p className="mb-3 text-sm text-faida-slate">{localizedField(copy, `menu.categories[${activeCategoryIndex}].description`, active.description)}</p> : null}
        <div className="space-y-3">
          {active.items.map((item, index) => ({ item, index, likeKey: JSON.stringify([active.name.trim().toLowerCase(), item.name.trim().toLowerCase(), String(item.priceETB), (item.currency ?? "ETB").toUpperCase()]) }))
            .sort((left, right) => (genericLikeCounts[right.likeKey] ?? 0) - (genericLikeCounts[left.likeKey] ?? 0) || Number(Boolean(genericLikedItems[right.likeKey])) - Number(Boolean(genericLikedItems[left.likeKey])) || left.index - right.index)
            .map(({ item, index, likeKey: genericLikeKey }) => {
            const path = `menu.categories[${activeCategoryIndex}].items[${index}]`;
            const itemName = localizedField(copy, `${path}.name`, item.name) ?? item.name;
            const itemDescription = localizedField(copy, `${path}.description`, item.description);
            return <article key={`${item.name}-${index}`} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <div><h2 className="font-semibold text-faida-navy">{itemName}</h2>
                  {itemDescription ? <p className="mt-1.5 text-sm leading-6 text-faida-slate">{itemDescription}</p> : null}
                  {!item.isAvailable ? <span className="mt-3 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">{t("common.unavailable")}</span> : null}
                  <button type="button" aria-pressed={Boolean(genericLikedItems[genericLikeKey])} disabled={!genericLikesLoaded || genericLikeCounts[genericLikeKey] === undefined} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); toggleGenericLike(genericLikeKey); }} className={`mt-3 inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold ${genericLikedItems[genericLikeKey] ? "border-rose-200 bg-rose-50 text-rose-700" : "border-slate-200 bg-white text-slate-600"}`}><span aria-hidden="true">{genericLikedItems[genericLikeKey] ? "♥" : "♡"}</span><span>{genericLikeCounts[genericLikeKey] ?? "…"}</span></button>
                </div>
                <span className="shrink-0 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold tabular-nums" style={{ color: accent }}>{formatPrice(item.priceETB, numberLocale, item.currency ?? "ETB")}</span>
              </div>
            </article>;
          })}
        </div>
      </section> : null}
    </div>
  );
}
