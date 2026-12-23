"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import LanguageSelector from "@/i18n/LanguageSelector";
import { useI18n } from "@/i18n/LocaleProvider";
import { localeMetadata } from "@/i18n/registry";
import type { RestaurantSettings } from "@/components/dashboard/wizard/restaurant";
import { restaurantSocialLabels, restaurantSocialPresets } from "@/components/dashboard/wizard/restaurant";
import { normalizeVCardSocialUrl, type VCardSocialPreset } from "@/components/dashboard/wizard/model";
import FaidatechLogo from "@/components/brand/FaidatechLogo";
import FaidatechSystemMark from "@/components/qr/FaidatechSystemMark";
import VCardIcon, { socialIconForPlatform } from "@/components/qr/VCardIcon";
import { colorContrastRatio, getReadableTextColor } from "@/lib/qr/brand-presentation";

type DiningItem = {
  name: string;
  category: string;
  priceETB: string | number;
  currency?: string;
  description?: string;
  imageUrl?: string;
  imageUrls?: string[];
  isAvailable?: boolean;
  dietaryTags?: string[];
};

type Props = {
  title: string;
  description: string;
  brandName: string;
  logoUrl: string;
  accentColor: string;
  restaurant: RestaurantSettings;
  items: DiningItem[];
  preview?: boolean;
};

type VisitorTheme = "light" | "dark";
const PUBLIC_THEME_KEY = "faidatech.public-visitor-theme.v1";
const RESTAURANT_LIKES_KEY = "faidatech.restaurant-likes.v1";

function dishPhotos(item: DiningItem): string[] {
  return [...new Set((item.imageUrls?.length ? item.imageUrls : item.imageUrl ? [item.imageUrl] : []).filter((url) => typeof url === "string" && url.trim()).map((url) => url.trim()))].slice(0, 3);
}

function dishLikeKey(item: DiningItem): string {
  return JSON.stringify([item.category.trim().toLocaleLowerCase(), item.name.trim().toLocaleLowerCase(), String(item.priceETB), (item.currency || "ETB").toUpperCase(), dishPhotos(item)]);
}

function DishPhotoGallery({ name, urls }: { name: string; urls: string[] }) {
  const [activePhoto, setActivePhoto] = useState(0);
  useEffect(() => {
    setActivePhoto((current) => urls.length ? current % urls.length : 0);
    if (urls.length < 2) return;
    const timer = window.setInterval(() => setActivePhoto((current) => (current + 1) % urls.length), 4200);
    return () => window.clearInterval(timer);
  }, [urls.length]);

  if (!urls.length) return null;
  return <div className="relative h-52 w-full overflow-hidden bg-stone-100 sm:h-44" aria-label={`${name || "Dish"} photos`}>
    {urls.map((url, index) => <img key={`${url}-${index}`} src={url} alt={index === activePhoto ? `${name || "Dish"} photo ${index + 1} of ${urls.length}` : ""} aria-hidden={index !== activePhoto} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out ${index === activePhoto ? "opacity-100" : "opacity-0"}`} />)}
    {urls.length > 1 ? <>
      <button type="button" onClick={() => setActivePhoto((current) => (current - 1 + urls.length) % urls.length)} aria-label="Previous dish photo" className="absolute left-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-lg font-bold text-white shadow">‹</button>
      <button type="button" onClick={() => setActivePhoto((current) => (current + 1) % urls.length)} aria-label="Next dish photo" className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-lg font-bold text-white shadow">›</button>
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

export default function RestaurantLivePreview({ title, description, brandName, logoUrl, accentColor, restaurant, items, preview = false }: Props) {
  const { locale } = useI18n();
  const categories = useMemo(() => [...new Set(items.map((item) => item.category.trim()).filter(Boolean))], [items]);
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
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [likedItems, setLikedItems] = useState<Record<string, boolean>>({});
  const [likesLoaded, setLikesLoaded] = useState(false);
  const [activePromoIndex, setActivePromoIndex] = useState(0);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState("");
  const promoSlides = useMemo(() => restaurant.promoBanners.filter((banner) => banner.title.trim() || banner.text.trim() || banner.imageUrl.trim()), [restaurant.promoBanners]);
  const active = categories.includes(activeCategory) ? activeCategory : categories[0] ?? "";
  const activeCategoryIndex = Math.max(0, categories.indexOf(active));
  const categorySlides = categories.length ? categories : [""];
  const categorySlideWidth = 100 / categorySlides.length;
  const cartItems = items.filter((item) => (quantities[item.name] ?? 0) > 0);
  const enabledPaymentMethods = restaurant.paymentMethods.filter((method) => method.enabled);
  const selectedPaymentMethod = enabledPaymentMethods.find((method) => method.id === selectedPaymentMethodId) ?? enabledPaymentMethods[0];
  const phone = restaurant.contactPhone.trim() || restaurant.conciergePhone.trim();
  const visibleSocialLinks = restaurant.socialLinks.filter((link) => link.url.trim());
  const brandPrimary = (restaurant.brandPrimaryColor || accentColor || "#14532D").toUpperCase();
  const brandAccent = (restaurant.brandAccentColor || accentColor || "#D97706").toUpperCase();
  const brandSurface = (restaurant.brandSurfaceColor || "#FBFAF7").toUpperCase();
  const brandInk = (restaurant.brandTextColor || "#292524").toUpperCase();
  const effectivePrimary = /^#[\da-f]{6}$/i.test(brandPrimary) ? brandPrimary : "#14532D";
  const effectiveAccent = /^#[\da-f]{6}$/i.test(brandAccent) ? brandAccent : "#D97706";
  const effectiveSurface = /^#[\da-f]{6}$/i.test(brandSurface) ? brandSurface : "#FBFAF7";
  const visibleSurface = !preview && theme === "dark" ? "#171815" : effectiveSurface;
  const whiteCardSurface = !preview && theme === "dark" ? "#252722" : "#FFFFFF";
  const surfaceInk = safeInk(brandInk, visibleSurface);
  const whiteCardInk = safeInk(brandInk, whiteCardSurface);
  const primaryInk = safeInk(brandInk, effectivePrimary);
  const accentInk = safeInk(brandInk, effectiveAccent);
  const mainPageSocialLinks = restaurantSocialPresets.flatMap((preset) => {
    if (restaurant.socialMainPage?.[preset] !== true) return [];
    const rawProfile = restaurant.socialProfiles?.[preset] ?? "";
    const builtUrl = rawProfile.trim() ? normalizeVCardSocialUrl(preset as VCardSocialPreset, rawProfile) : "";
    const legacyLink = visibleSocialLinks.find((link) => link.platform.trim().toLowerCase() === restaurantSocialLabels[preset].toLowerCase());
    const url = builtUrl || legacyLink?.url || "";
    return url ? [{ preset, label: restaurantSocialLabels[preset], url }] : [];
  });
  const callHref = phone ? `tel:${phone.replace(/[^+\d]/g, "")}` : "";
  const supportPhone = process.env.NEXT_PUBLIC_FAIDATECH_PHONE?.trim() || "+251975498916";
  const supportPhoneHref = `tel:${supportPhone.replace(/[^+\d]/g, "")}`;
  const emailHref = restaurant.contactEmail.trim() ? `mailto:${restaurant.contactEmail.trim()}` : "";
  const mapHref = restaurant.address.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}` : "";
  const currencyPrice = (item: DiningItem) => {
    const currency = (item.currency || "ETB").toUpperCase();
    try { return new Intl.NumberFormat(localeMetadata[locale].formattingLocale, { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(item.priceETB)); }
    catch { return `${currency} ${Number(item.priceETB).toFixed(2)}`; }
  };

  useEffect(() => {
    if (preview) return;
    const shell = document.querySelector<HTMLElement>(".public-visitor-theme");
    shell?.classList.add("restaurant-visitor-mode");
    return () => shell?.classList.remove("restaurant-visitor-mode");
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
    try {
      const saved = window.localStorage.getItem(RESTAURANT_LIKES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as unknown;
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          const liked: Record<string, boolean> = {};
          for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
            if (value === true) liked[key] = true;
          }
          setLikedItems(liked);
        }
      }
    } catch {
      // Likes still work for the current visit if browser storage is unavailable.
    } finally {
      setLikesLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!likesLoaded) return;
    try { window.localStorage.setItem(RESTAURANT_LIKES_KEY, JSON.stringify(likedItems)); } catch { /* keep the current visit's likes in memory */ }
  }, [likesLoaded, likedItems]);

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
    if (restaurant.reservationUrl) window.open(restaurant.reservationUrl, "_blank", "noopener,noreferrer");
    else if (callHref) window.location.href = callHref;
  };
  const changeQuantity = (name: string, by: number) => setQuantities((current) => ({ ...current, [name]: Math.max(0, (current[name] ?? 0) + by) }));
  const toggleLike = (key: string) => setLikedItems((current) => ({ ...current, [key]: !current[key] }));
  const continueOrder = () => {
    if (selectedPaymentMethod?.link) window.open(selectedPaymentMethod.link, "_blank", "noopener,noreferrer");
    setOrderSheetOpen(false);
  };
  const scrollMenuToTop = () => {
    requestAnimationFrame(() => {
      const menu = document.getElementById("dining-menu");
      if (!menu) return;
      const previewScroller = menu.closest<HTMLElement>(".restaurant-preview-scroll");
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
    if (categories.length < 2 || (event.pointerType === "mouse" && event.button !== 0)) return;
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

  const frameClass = preview
    ? "mx-auto flex h-[min(82dvh,800px)] w-auto max-w-[380px] aspect-[9/19] flex-col overflow-hidden rounded-[30px] border-[6px] border-slate-900 bg-white shadow-2xl lg:h-full lg:max-h-[800px]"
    : "restaurant-public-view relative mx-auto min-h-screen w-full max-w-5xl overflow-visible text-stone-900";

  return <>
    {!preview ? <style jsx global>{`
      .public-visitor-theme:has(.restaurant-public-view) { max-width: none !important; padding: 0 !important; }
      .public-visitor-theme:has(.restaurant-public-view) > header,
      .public-visitor-theme:has(.restaurant-public-view) > .public-theme-toggle-row { display: none !important; }
      .public-visitor-theme.restaurant-visitor-mode { max-width: none !important; padding: 0 !important; }
      .public-visitor-theme.restaurant-visitor-mode > header,
      .public-visitor-theme.restaurant-visitor-mode > .public-theme-toggle-row { display: none !important; }
      .public-visitor-theme[data-public-theme="dark"] .restaurant-public-view { background: #171815 !important; color: #f5f5f4 !important; }
      .public-visitor-theme[data-public-theme="dark"] .restaurant-public-view [class~="bg-white"],
      .public-visitor-theme[data-public-theme="dark"] .restaurant-public-view [class~="bg-white/95"],
      .public-visitor-theme[data-public-theme="dark"] .restaurant-public-view [class*="bg-[#fbfaf7]"] { background-color: #252722 !important; }
      .public-visitor-theme[data-public-theme="dark"] .restaurant-public-view [class~="bg-stone-200"] { background-color: #252722 !important; }
      .public-visitor-theme[data-public-theme="dark"] .restaurant-public-view [class~="text-stone-900"],
      .public-visitor-theme[data-public-theme="dark"] .restaurant-public-view [class~="text-stone-800"],
      .public-visitor-theme[data-public-theme="dark"] .restaurant-public-view [class~="text-stone-700"] { color: #f5f5f4 !important; }
      .public-visitor-theme[data-public-theme="dark"] .restaurant-public-view [class~="text-stone-600"],
      .public-visitor-theme[data-public-theme="dark"] .restaurant-public-view [class~="text-stone-500"] { color: #c9c9c4 !important; }
      .public-visitor-theme[data-public-theme="dark"] .restaurant-public-view [class*="border-stone-"] { border-color: #454740 !important; }
      @keyframes restaurant-view-splash { 0%, 72% { opacity: 1; visibility: visible; } 100% { opacity: 0; visibility: hidden; pointer-events: none; } }
      @keyframes restaurant-view-logo { 0% { opacity: .65; transform: scale(.94); } 24% { opacity: 1; transform: scale(1); } 74% { opacity: 1; transform: scale(1.02); } 100% { opacity: 0; transform: scale(1.06); } }
      .restaurant-view-splash { animation: restaurant-view-splash 1.55s cubic-bezier(.22,.61,.36,1) forwards; }
      .restaurant-view-splash-logo { animation: restaurant-view-logo 1.55s cubic-bezier(.22,.61,.36,1) forwards; }
      @media (prefers-reduced-motion: reduce) { .restaurant-view-splash, .restaurant-view-splash-logo { animation-duration: .01ms; } }
      .restaurant-preview-scroll { scrollbar-width: none; -ms-overflow-style: none; scroll-behavior: smooth; -webkit-overflow-scrolling: touch; }
      .restaurant-preview-scroll::-webkit-scrollbar { display: none; width: 0; height: 0; }
    `}</style> : null}
    {preview ? <style jsx global>{`
      .restaurant-preview-scroll { scrollbar-width: none; -ms-overflow-style: none; scroll-behavior: smooth; -webkit-overflow-scrolling: touch; }
      .restaurant-preview-scroll::-webkit-scrollbar { display: none; width: 0; height: 0; }
    `}</style> : null}
    {!preview ? <div className="restaurant-view-splash fixed inset-0 z-[200] grid place-items-center bg-slate-950" aria-hidden="true"><div className="restaurant-view-splash-logo flex flex-col items-center gap-4"><div className="rounded-3xl bg-white px-7 py-5 shadow-2xl"><FaidatechSystemMark size={43} theme="light" animate animationDurationMs={1450} className="h-12 w-auto" /></div><span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/80">A menu made for you</span></div></div> : null}
    <div id={preview ? "restaurant-preview" : undefined} className={frameClass} style={{ backgroundColor: visibleSurface, color: surfaceInk }}>
      {!preview ? <div ref={settingsRef} className="fixed left-3 right-3 top-3 z-[70] flex items-start gap-2">
        <button type="button" aria-label={settingsOpen ? "Close display controls" : "Open display controls"} aria-expanded={settingsOpen} onClick={() => setSettingsOpen((open) => !open)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-stone-200 bg-white/95 text-stone-700 shadow-lg backdrop-blur transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-700">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path strokeLinecap="round" strokeLinejoin="round" d="m19.4 15 .1.1 1.2.9-1.2 2.1-1.5-.6a8 8 0 0 1-1.6.9l-.3 1.6h-2.4l-.3-1.6a8 8 0 0 1-1.6-.9l-1.5.6-1.2-2.1 1.2-.9a7 7 0 0 1 0-1.8l-1.2-.9 1.2-2.1 1.5.6a8 8 0 0 1 1.6-.9l.3-1.6h2.4l.3 1.6a8 8 0 0 1 1.6.9l1.5-.6 1.2 2.1-1.2.9a7 7 0 0 1 0 1.8Z"/></svg>
        </button>
        <div aria-hidden={!settingsOpen} inert={!settingsOpen} className={`min-w-0 flex-1 overflow-hidden transition-[max-width,opacity,transform] duration-300 ease-out ${settingsOpen ? "max-w-[calc(100vw-4.5rem)] translate-x-0 opacity-100" : "max-w-0 -translate-x-2 opacity-0 pointer-events-none"}`}>
          <div className="flex min-h-11 items-center gap-2 rounded-2xl border border-stone-200 bg-white/95 px-2 py-1.5 shadow-lg backdrop-blur">
            <LanguageSelector compact autoTranslate />
            <button type="button" onClick={toggleTheme} className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-base font-bold shadow-sm ${theme === "dark" ? "border-slate-500 bg-slate-800 text-amber-300" : "border-stone-300 bg-stone-100 text-slate-800"}`} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Light mode" : "Dark mode"}><span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span></button>
            <button type="button" onClick={() => { setSettingsOpen(false); setDrawerOpen(true); }} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-stone-200 text-lg text-stone-700" aria-label="Open restaurant menu" title="Restaurant menu"><span aria-hidden="true">☰</span></button>
          </div>
        </div>
      </div> : <div className="flex h-7 shrink-0 items-center justify-center bg-slate-900"><span className="h-1.5 w-14 rounded-full bg-slate-500" /></div>}

      <div className={preview ? "restaurant-preview-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain" : ""}>
        <section aria-label="Restaurant hero cover" className="relative z-0 h-40 w-full overflow-visible sm:h-56">
          <div className="absolute inset-0 overflow-hidden rounded-b-2xl bg-stone-200">
            {restaurant.heroImageUrl ? <img src={restaurant.heroImageUrl} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full bg-gradient-to-br from-stone-200 via-stone-100 to-emerald-50" />}
          </div>
        </section>

        <main className="mx-auto w-full max-w-3xl px-4 pb-6 sm:px-6">
          <div className="relative z-10 -mt-11 flex justify-center">
            {logoUrl ? <img src={logoUrl} alt={`${brandName} logo`} className="h-[5.5rem] w-[5.5rem] rounded-2xl border-2 bg-white object-contain p-1 shadow-md" style={{ borderColor: visibleSurface }} /> : <span className="grid h-[5.5rem] w-[5.5rem] place-items-center rounded-2xl border-2 text-3xl font-bold shadow-md" style={{ backgroundColor: effectivePrimary, color: primaryInk, borderColor: visibleSurface }}>{brandName.slice(0, 1) || "R"}</span>}
          </div>
          {mainPageSocialLinks.length ? <div role="group" aria-label="Restaurant social profiles" className="mx-auto mt-3 flex max-w-full items-center justify-center gap-2 overflow-x-auto px-1">
            {mainPageSocialLinks.map(({ preset, label, url }) => <a key={preset} href={url} target="_blank" rel="noreferrer" aria-label={label} title={label} className="grid h-9 w-9 shrink-0 place-items-center rounded-full shadow-sm transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ backgroundColor: effectiveAccent, color: accentInk, outlineColor: effectivePrimary }}><VCardIcon name={preset} size={18} /></a>)}
          </div> : null}
          <div className="pt-3 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: surfaceInk }}>{restaurant.cuisineTags.slice(0, 3).join(" · ") || brandName}</p>
            <h1 className="mt-1 break-words text-2xl font-semibold tracking-tight sm:text-3xl" style={{ color: surfaceInk }}>{title || "Your restaurant name"}</h1>
            {restaurant.tagline || description ? <p className="mx-auto mt-2 max-w-xl text-sm leading-5" style={{ color: surfaceInk }}>{restaurant.tagline || description}</p> : null}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[10px] font-semibold">
              <span className={`rounded-full px-3 py-1 ${restaurant.isOpen ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}`}>{restaurant.isOpen ? "OPEN NOW" : "CLOSED"}</span>
              {restaurant.hours ? <span className="rounded-full border border-stone-200 bg-white px-3 py-1" style={{ backgroundColor: whiteCardSurface, color: whiteCardInk }}>{restaurant.hours}</span> : null}
            </div>
          </div>

          <div className={`mt-5 grid gap-2.5 ${restaurant.reservationsEnabled ? "grid-cols-2" : "grid-cols-1"}`}>
            {restaurant.reservationsEnabled ? <button type="button" onClick={openReservation} className="min-h-11 rounded-xl px-3 py-2.5 text-xs font-bold shadow-sm" style={{ backgroundColor: effectiveAccent, color: accentInk }}>Reserve Table</button> : null}
            <a href="#dining-menu" className="grid min-h-11 place-items-center rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-xs font-bold" style={{ backgroundColor: whiteCardSurface, color: whiteCardInk }}>View Menu</a>
          </div>
          {restaurant.styleTags.length ? <div className="mt-4 flex flex-wrap justify-center gap-1.5">{restaurant.styleTags.map((tag) => <span key={tag} className="rounded-full px-2.5 py-1 text-[9px] font-medium" style={{ backgroundColor: visibleSurface, color: surfaceInk }}>{tag}</span>)}</div> : null}

          <section id="dining-menu" className="mt-8 scroll-mt-[5rem]">
            <div className="mb-3 flex items-end justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: surfaceInk }}>THE KITCHEN</p><h2 className="mt-1 text-xl font-semibold tracking-tight" style={{ color: surfaceInk }}>Menu</h2></div><span className="text-[9px] font-semibold uppercase tracking-wide" style={{ color: surfaceInk }}>{restaurant.serviceMode === "SIGNATURE" ? "Tasting" : restaurant.serviceMode === "COUNTER" ? "Quick table order" : "À la carte"}</span></div>
            <div className={`sticky ${preview ? "top-0" : "top-14"} z-40 -mx-4 flex gap-2 overflow-x-auto px-4 py-1.5 shadow-sm sm:-mx-6 sm:px-6`} style={{ backgroundColor: visibleSurface }} role="tablist" aria-label="Menu categories">
              {categories.map((category) => <button key={category} type="button" role="tab" aria-selected={active === category} onClick={() => { setActiveCategory(category); scrollMenuToTop(); }} className="shrink-0 rounded-full border px-3.5 py-2 text-[10px] font-semibold transition" style={active === category ? { backgroundColor: effectivePrimary, borderColor: effectivePrimary, color: primaryInk } : { backgroundColor: "#FFFFFF", borderColor: "#E7E5E4", color: safeInk(brandInk, "#FFFFFF") }}>{category}</button>)}
              {!categories.length ? <span className="text-xs text-stone-400">Add dishes to see menu categories</span> : null}
            </div>
            <div className="mt-2 overflow-hidden [touch-action:pan-y]" role="tabpanel" aria-label={`${active || "Menu"} dishes`} onPointerDown={startCategorySwipe} onPointerMove={moveCategorySwipe} onPointerUp={finishCategorySwipe} onPointerCancel={cancelCategorySwipe} onClickCapture={(event) => { if (suppressSlideClick.current) { event.preventDefault(); event.stopPropagation(); suppressSlideClick.current = false; } }}>
              <div className="flex" style={{ width: `${categorySlides.length * 100}%`, transform: `translate3d(calc(-${activeCategoryIndex * categorySlideWidth}% + ${categoryDragOffset}px), 0, 0)`, transition: categoryDragging ? "none" : "transform 380ms cubic-bezier(0.22, 0.61, 0.36, 1)" }}>
                {categorySlides.map((category, categoryIndex) => {
                  const slideItems = category ? items.map((item, sourceIndex) => ({ item, sourceIndex, likeKey: dishLikeKey(item) })).filter(({ item }) => item.category.trim() === category).sort((left, right) => Number(Boolean(likedItems[right.likeKey])) - Number(Boolean(likedItems[left.likeKey])) || left.sourceIndex - right.sourceIndex) : [];
                  const isActiveSlide = categoryIndex === activeCategoryIndex;
                  return <div key={category || "empty-menu"} aria-hidden={!isActiveSlide} inert={!isActiveSlide} className="shrink-0" style={{ width: `${categorySlideWidth}%` }}>
                    <div className={`grid grid-cols-1 gap-2.5 ${preview ? "" : "md:grid-cols-2 lg:grid-cols-3"}`}>
                      {slideItems.map(({ item, likeKey }) => <article key={likeKey} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                        <DishPhotoGallery name={item.name} urls={dishPhotos(item)} />
                        <div className="flex items-start justify-between gap-3 p-3.5">
                          <div className="min-w-0"><h3 className="break-words text-sm font-semibold text-stone-900">{item.name || "Dish name"}</h3>{item.description ? <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-stone-500">{item.description}</p> : null}
                            <button type="button" aria-pressed={Boolean(likedItems[likeKey])} aria-label={`${likedItems[likeKey] ? "Unlike" : "Like"} ${item.name || "dish"}; ${likedItems[likeKey] ? 1 : 0} likes`} title="Your like is saved on this device" onClick={() => toggleLike(likeKey)} className={`mt-2 inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-semibold transition ${likedItems[likeKey] ? "border-rose-200 bg-rose-50 text-rose-700" : "border-stone-200 bg-white text-stone-600 hover:border-rose-200 hover:text-rose-700"}`}><span aria-hidden="true">{likedItems[likeKey] ? "♥" : "♡"}</span><span>{likedItems[likeKey] ? 1 : 0}</span></button>
                            {item.dietaryTags?.length ? <div className="mt-2 flex flex-wrap gap-1">{item.dietaryTags.map((tag) => <span key={tag} className="rounded-full bg-[#eff3ec] px-2 py-0.5 text-[8px] font-semibold text-[#52664a]">{tag}</span>)}</div> : null}
                            {item.isAvailable === false ? <p className="mt-2 text-[9px] font-semibold text-stone-400">Currently unavailable</p> : null}
                          </div>
                          <div className="shrink-0 text-end"><span className="whitespace-nowrap text-xs font-bold text-stone-900">{currencyPrice(item)}</span>{restaurant.tableOrderingEnabled && item.isAvailable !== false ? <button type="button" onClick={() => changeQuantity(item.name, 1)} className="mt-2 block rounded-lg border border-stone-300 px-2 py-1 text-[9px] font-bold text-stone-700 hover:bg-stone-50">Add</button> : null}</div>
                        </div>
                      </article>)}
                      {!slideItems.length ? <div className="rounded-xl border border-dashed border-stone-300 p-5 text-center text-xs text-stone-400">{category ? "Your dishes will appear here." : "Add dishes to see menu categories"}</div> : null}
                    </div>
                  </div>;
                })}
              </div>
            </div>
          </section>

          {promoSlides.length && promoSlides[activePromoIndex % promoSlides.length] ? (() => {
            const promo = promoSlides[activePromoIndex % promoSlides.length];
            return <section aria-label="Restaurant promotions" className="mt-6">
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

      {restaurant.tableOrderingEnabled ? <div className={`${preview ? "shrink-0" : "sticky bottom-0 z-20"} border-t border-stone-200 bg-white/95 p-3 shadow-[0_-8px_24px_rgba(28,25,23,0.08)] backdrop-blur`}>
        <div className="mx-auto flex max-w-3xl items-center gap-2"><button type="button" onClick={() => setOrderSheetOpen(true)} className="flex min-h-11 flex-1 items-center justify-between rounded-xl px-4 text-xs font-bold" style={{ backgroundColor: effectiveAccent, color: accentInk }}><span>Table Order</span><span>{Object.values(quantities).reduce((sum, value) => sum + value, 0)} items</span></button></div>
      </div> : null}
      {preview ? <div className="flex h-6 shrink-0 items-center justify-center bg-slate-900"><span className="h-1 w-14 rounded-full bg-slate-500" /></div> : null}

      {drawerOpen ? <div className="fixed inset-0 z-[90] bg-slate-950/40" role="presentation" onClick={() => setDrawerOpen(false)}>
        <aside role="dialog" aria-modal="true" aria-label={`${brandName} restaurant menu`} onClick={(event) => event.stopPropagation()} className="flex h-dvh w-[min(65vw,380px)] max-w-[65vw] flex-col overflow-hidden bg-white p-3 shadow-2xl sm:w-[min(55vw,380px)] sm:max-w-[380px] sm:p-5">
          <div className="flex shrink-0 items-start justify-between gap-2 border-b border-stone-100 pb-3"><div className="flex min-w-0 items-center gap-2">{logoUrl ? <img src={logoUrl} alt="" className="h-16 w-16 shrink-0 rounded-2xl border border-stone-200 bg-white object-contain p-1" /> : <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-stone-800 text-2xl font-bold text-white">{brandName.slice(0, 1) || "R"}</span>}<div className="min-w-0"><p className="break-words text-sm font-semibold text-stone-900">{brandName}</p><p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500">Restaurant menu</p></div></div><button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close restaurant menu" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-stone-200 text-xl text-stone-600">×</button></div>
          <nav className="mt-3 min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain" aria-label="Restaurant navigation"><p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">Menu categories</p>{categories.map((category) => <button key={category} type="button" onClick={() => goToMenuCategory(category)} className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-stone-700 hover:bg-stone-50">{category}</button>)}<button type="button" onClick={() => { setDrawerOpen(false); openReservation(); }} className="mt-3 w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-stone-800 hover:bg-stone-50">Reserve Table</button><button type="button" onClick={() => { setDrawerOpen(false); setContactExpanded(false); setContactOpen(true); }} className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-stone-700 hover:bg-stone-50">Contact</button>{visibleSocialLinks.length ? <><p className="px-2 pb-1 pt-4 text-[10px] font-bold uppercase tracking-wider text-stone-400">Connect</p>{visibleSocialLinks.map((link, index) => <a key={`${link.platform}-${link.url}-${index}`} href={link.url.trim()} target="_blank" rel="noreferrer" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"><VCardIcon name={socialIconForPlatform(link.platform)} size={16} /><span className="min-w-0 truncate">{link.label.trim() || link.platform.trim() || "Link"}</span></a>)}</> : null}</nav>
          <footer className="shrink-0 border-t border-stone-100 bg-white pt-3">
            {restaurant.address || restaurant.contactEmail || phone ? <div className="mb-2 space-y-1 text-[10px] leading-4 text-stone-600">{restaurant.address ? <p className="break-words">{restaurant.address}</p> : null}{phone ? <a className="block break-words font-semibold" href={callHref}>{phone}</a> : null}{restaurant.contactEmail ? <a className="block break-all" href={emailHref}>{restaurant.contactEmail}</a> : null}</div> : null}
            <div className="flex flex-col items-center gap-1"><FaidatechLogo className="h-7 w-auto" fallbackClassName="text-xs font-extrabold tracking-tight text-faida-navy" /><p className="text-center text-[9px] leading-4 text-stone-500">Phone support: <a className="font-semibold underline" href={supportPhoneHref}>{supportPhone}</a></p><a href="https://faidatech-qr-system.vercel.app/" target="_blank" rel="noreferrer" className="text-[10px] font-bold text-emerald-800 underline">Create your own QR</a></div>
          </footer>
        </aside>
      </div> : null}

      {contactOpen ? <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/45 p-0 sm:items-center sm:p-4" role="presentation" onClick={() => setContactOpen(false)}>
        <section role="dialog" aria-modal="true" aria-labelledby="restaurant-contact-title" onClick={(event) => event.stopPropagation()} className={`flex w-full max-w-lg flex-col overflow-hidden shadow-2xl transition-[height,max-height,border-radius] duration-300 ease-out ${contactExpanded ? "h-[100dvh] max-h-[100dvh] rounded-t-none" : "h-[50dvh] max-h-[50dvh] rounded-t-[28px]"} sm:h-auto sm:max-h-[88dvh] sm:rounded-[28px]`} style={{ backgroundColor: visibleSurface, color: surfaceInk }}>
          <div role="button" tabIndex={0} aria-label="Drag up to expand contact details" onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setContactExpanded((expanded) => !expanded); } }} onPointerDown={startContactSheetDrag} onPointerUp={finishContactSheetDrag} onPointerCancel={cancelContactSheetDrag} className="mx-auto mt-2 grid h-6 w-16 shrink-0 cursor-grab touch-none place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 sm:hidden"><span className="h-1 w-12 rounded-full bg-stone-300" /></div>
          <div className="flex shrink-0 items-start justify-between gap-3 px-5 pb-3 pt-2 sm:pt-5"><div><p className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: surfaceInk }}>{brandName}</p><h2 id="restaurant-contact-title" className="mt-1 text-xl font-semibold" style={{ color: surfaceInk }}>Contact the restaurant</h2></div><div className="flex shrink-0 items-center gap-2"><button type="button" onClick={() => setContactExpanded((expanded) => !expanded)} aria-expanded={contactExpanded} aria-label={contactExpanded ? "Collapse contact details" : "Expand contact details"} title={contactExpanded ? "Collapse" : "Expand"} className="grid h-9 w-9 place-items-center rounded-full border border-stone-200 bg-white text-lg sm:hidden" style={{ backgroundColor: whiteCardSurface, color: whiteCardInk }}>{contactExpanded ? "↓" : "↑"}</button><button type="button" onClick={() => setContactOpen(false)} aria-label="Close contact details" className="grid h-9 w-9 place-items-center rounded-full border border-stone-200 bg-white text-lg" style={{ backgroundColor: whiteCardSurface, color: whiteCardInk }}>×</button></div></div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
            <div className="space-y-2.5">
              {restaurant.hours ? <div className="rounded-xl border border-stone-200 bg-white p-3"><span className="block text-[9px] font-bold uppercase tracking-wide text-stone-400">Hours</span><span className="mt-1 block text-sm text-stone-800">{restaurant.hours}</span></div> : null}
              {phone ? <a href={callHref} className="block rounded-xl border border-stone-200 bg-white p-3"><span className="block text-[9px] font-bold uppercase tracking-wide text-stone-400">Phone</span><span className="mt-1 block text-sm font-semibold text-stone-800">{phone}</span></a> : null}
              {restaurant.contactEmail ? <a href={emailHref} className="block rounded-xl border border-stone-200 bg-white p-3"><span className="block text-[9px] font-bold uppercase tracking-wide text-stone-400">Email</span><span className="mt-1 block break-all text-sm font-semibold text-stone-800">{restaurant.contactEmail}</span></a> : null}
              {restaurant.address ? <div className="rounded-xl border border-stone-200 bg-white p-3"><span className="block text-[9px] font-bold uppercase tracking-wide text-stone-400">Address</span><span className="mt-1 block text-sm text-stone-800">{restaurant.address}</span>{mapHref ? <a href={mapHref} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-xs font-bold text-emerald-800 underline">Open directions</a> : null}</div> : null}
              {visibleSocialLinks.length ? <div className="rounded-xl border border-stone-200 bg-white p-3"><p className="text-[9px] font-bold uppercase tracking-wide text-stone-400">Social media & links</p><div className="mt-2 flex flex-wrap gap-2.5">{visibleSocialLinks.map((link, index) => <a key={`${link.platform}-${link.url}-${index}`} href={link.url.trim()} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700"><VCardIcon name={socialIconForPlatform(link.platform)} size={19} /><span>{link.label.trim() || link.platform.trim() || "Link"}</span></a>)}</div></div> : null}
              {!phone && !restaurant.contactEmail && !restaurant.address && !visibleSocialLinks.length && !restaurant.hours ? <p className="rounded-xl border border-dashed border-stone-300 p-4 text-center text-sm text-stone-500">Contact details have not been added yet.</p> : null}
            </div>
          </div>
        </section>
      </div> : null}

      {orderSheetOpen ? <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/45 sm:items-center sm:p-4" role="presentation" onClick={() => setOrderSheetOpen(false)}>
        <section role="dialog" aria-modal="true" aria-labelledby="restaurant-order-title" onClick={(event) => event.stopPropagation()} className="max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] p-5 shadow-2xl sm:rounded-[28px]" style={{ backgroundColor: visibleSurface, color: surfaceInk }}>
          <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-stone-300 sm:hidden" />
          <div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: surfaceInk }}>{brandName}</p><h2 id="restaurant-order-title" className="mt-1 text-xl font-semibold" style={{ color: surfaceInk }}>Table order</h2></div><button type="button" onClick={() => setOrderSheetOpen(false)} aria-label="Close order sheet" className="grid h-9 w-9 place-items-center rounded-full border border-stone-200 bg-white text-lg">×</button></div>
          <label className="mt-4 block text-xs font-semibold" style={{ color: surfaceInk }}>Table number<input type="number" min={restaurant.tableNumberFrom || 1} max={restaurant.tableNumberTo || undefined} defaultValue={restaurant.tableNumberFrom || 1} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-900" /></label>
          <div className="mt-4 space-y-2">{cartItems.length ? cartItems.map((item) => <div key={item.name} className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-3"><div className="min-w-0"><p className="truncate text-xs font-semibold text-stone-800">{item.name}</p><p className="mt-0.5 text-[10px] text-stone-500">{currencyPrice(item)}</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => changeQuantity(item.name, -1)} className="grid h-7 w-7 place-items-center rounded-full border">−</button><span className="min-w-4 text-center text-xs font-bold">{quantities[item.name]}</span><button type="button" onClick={() => changeQuantity(item.name, 1)} className="grid h-7 w-7 place-items-center rounded-full border">+</button></div></div>) : <p className="rounded-xl border border-dashed border-stone-300 p-4 text-center text-xs text-stone-500">Choose a dish and add it to your table order.</p>}</div>
          <fieldset className="mt-4 rounded-xl bg-white p-3"><legend className="text-[10px] font-bold uppercase tracking-wide text-stone-500">Choose payment method</legend><div className="mt-2 space-y-1.5">{enabledPaymentMethods.map((method) => <label key={method.id} className="flex cursor-pointer items-start gap-2 rounded-lg border border-stone-100 p-2 text-[10px] text-stone-700"><input type="radio" name="restaurant-payment-method" checked={(selectedPaymentMethod?.id ?? "") === method.id} onChange={() => setSelectedPaymentMethodId(method.id)} className="mt-0.5 accent-stone-800" /><span><span className="font-semibold">{method.name}</span>{method.note ? <span className="mt-0.5 block text-stone-500">{method.note}</span> : method.link ? <span className="mt-0.5 block text-stone-500">Online checkout available</span> : null}</span></label>)}{!enabledPaymentMethods.length ? <span className="text-[10px] text-stone-400">Ask your concierge about payment.</span> : null}</div></fieldset>
          {restaurant.reservationNote ? <p className="mt-3 text-[10px] leading-4" style={{ color: surfaceInk }}>{restaurant.reservationNote}</p> : null}
          <button type="button" onClick={continueOrder} disabled={!cartItems.length} className="mt-4 min-h-11 w-full rounded-xl px-4 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50" style={{ backgroundColor: effectiveAccent, color: accentInk }}>{selectedPaymentMethod?.link ? "Pay now" : "Confirm order"}</button>
        </section>
      </div> : null}
    </div>
  </>;
}
