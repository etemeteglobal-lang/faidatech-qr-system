"use client";

import { useMemo, useState } from "react";
import type { RestaurantSettings } from "@/components/dashboard/wizard/restaurant";

type DiningItem = {
  name: string;
  category: string;
  priceETB: string | number;
  currency?: string;
  description?: string;
  imageUrl?: string;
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

export default function RestaurantLivePreview({ title, description, brandName, logoUrl, accentColor, restaurant, items, preview = false }: Props) {
  const categories = useMemo(() => [...new Set(items.map((item) => item.category.trim()).filter(Boolean))], [items]);
  const [activeCategory, setActiveCategory] = useState("");
  const [orderSheetOpen, setOrderSheetOpen] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState("");
  const active = categories.includes(activeCategory) ? activeCategory : categories[0] ?? "";
  const visibleItems = items.filter((item) => item.category.trim() === active);
  const cartItems = items.filter((item) => (quantities[item.name] ?? 0) > 0);
  const enabledPaymentMethods = restaurant.paymentMethods.filter((method) => method.enabled);
  const selectedPaymentMethod = enabledPaymentMethods.find((method) => method.id === selectedPaymentMethodId) ?? enabledPaymentMethods[0];
  const callHref = restaurant.conciergePhone.trim() ? `tel:${restaurant.conciergePhone.replace(/[^+\d]/g, "")}` : "";
  const mapHref = restaurant.address.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}` : "";
  const openReservation = () => {
    if (restaurant.reservationUrl) window.open(restaurant.reservationUrl, "_blank", "noopener,noreferrer");
    else if (callHref) window.location.href = callHref;
  };
  const changeQuantity = (name: string, by: number) => setQuantities((current) => ({ ...current, [name]: Math.max(0, (current[name] ?? 0) + by) }));
  const continueOrder = () => {
    if (selectedPaymentMethod?.link) window.open(selectedPaymentMethod.link, "_blank", "noopener,noreferrer");
    setOrderSheetOpen(false);
  };
  const currencyPrice = (item: DiningItem) => {
    const currency = (item.currency || "ETB").toUpperCase();
    try { return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(item.priceETB)); }
    catch { return `${currency} ${Number(item.priceETB).toFixed(2)}`; }
  };

  return <div className={`${preview ? "mx-auto flex aspect-[9/19] max-h-[calc(100dvh-10rem)] w-full max-w-[360px] min-w-0 flex-col overflow-hidden rounded-[28px] border-[6px] border-slate-900 bg-white shadow-xl" : "overflow-hidden rounded-[28px] border border-stone-200 bg-[#fbfaf7] shadow-sm"}`}>
    {preview ? <div className="flex h-7 shrink-0 items-center justify-center bg-slate-900"><span className="h-1.5 w-14 rounded-full bg-slate-500" /></div> : null}
    <div className={`${preview ? "min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable]" : ""}`}>
      <header className="relative isolate min-h-48 overflow-hidden bg-stone-900 text-white">
        {restaurant.heroImageUrl ? <img src={restaurant.heroImageUrl} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" /> : null}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
        <div className="flex min-h-48 flex-col justify-end p-5 sm:p-7">
          <div className="mb-4 flex items-center gap-2.5">
            {logoUrl ? <img src={logoUrl} alt={`${brandName} logo`} className="h-9 w-9 rounded-xl bg-white object-contain p-1" /> : <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-sm font-black text-white">{brandName.slice(0, 1) || "R"}</span>}
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85">{brandName}</span>
          </div>
          <h1 className="break-words text-2xl font-semibold tracking-tight sm:text-3xl">{title || "Your restaurant name"}</h1>
          {restaurant.tagline ? <p className="mt-1.5 max-w-xl text-sm leading-5 text-white/85">{restaurant.tagline}</p> : description ? <p className="mt-1.5 max-w-xl line-clamp-2 text-sm leading-5 text-white/85">{description}</p> : null}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] font-semibold">
            <span className={`rounded-full px-2.5 py-1 ${restaurant.isOpen ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-800"}`}>{restaurant.isOpen ? "OPEN NOW" : "CLOSED"}</span>
            {restaurant.cuisineTags.slice(0, 2).map((tag) => <span key={tag} className="rounded-full border border-white/35 bg-black/15 px-2.5 py-1 text-white">{tag}</span>)}
          </div>
        </div>
      </header>

      <div className="space-y-5 p-4 sm:p-6">
        <div className="grid grid-cols-3 gap-2">
          {restaurant.reservationsEnabled ? <button type="button" onClick={openReservation} className="rounded-xl px-2 py-2.5 text-[10px] font-bold text-white shadow-sm" style={{ backgroundColor: accentColor }}>Reserve Table</button> : <span />}
          <a href="#dining-menu" className="rounded-xl border border-stone-300 bg-white px-2 py-2.5 text-center text-[10px] font-bold text-stone-800">View Menu</a>
          {callHref ? <a href={callHref} className="rounded-xl border border-stone-300 bg-white px-2 py-2.5 text-center text-[10px] font-bold text-stone-800">Call Concierge</a> : <span />}
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] leading-4 text-stone-500">
          {restaurant.hours ? <span>{restaurant.hours}</span> : null}
          {restaurant.address ? <span>{restaurant.address}</span> : null}
          {restaurant.dressCodeNote ? <span>{restaurant.dressCodeNote}</span> : null}
        </div>
        {restaurant.styleTags.length ? <div className="flex flex-wrap gap-1.5">{restaurant.styleTags.map((tag) => <span key={tag} className="rounded-full bg-stone-100 px-2.5 py-1 text-[9px] font-medium text-stone-600">{tag}</span>)}</div> : null}

        <section id="dining-menu" className="scroll-mt-4">
          <div className="mb-3 flex items-end justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.2em] text-stone-500">THE KITCHEN</p><h2 className="mt-1 text-lg font-semibold tracking-tight text-stone-900">Menu</h2></div><span className="text-[9px] font-semibold uppercase tracking-wide text-stone-400">{restaurant.serviceMode === "SIGNATURE" ? "Tasting" : restaurant.serviceMode === "COUNTER" ? "Quick table order" : "À la carte"}</span></div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6" role="tablist" aria-label="Menu categories">
            {categories.map((category) => <button key={category} type="button" role="tab" aria-selected={active === category} onClick={() => setActiveCategory(category)} className={`shrink-0 rounded-full border px-3.5 py-2 text-[10px] font-semibold transition ${active === category ? "border-stone-900 bg-stone-900 text-white" : "border-stone-200 bg-white text-stone-600"}`}>{category}</button>)}
            {!categories.length ? <span className="text-xs text-stone-400">Add dishes to see menu categories</span> : null}
          </div>
          <div className="mt-2 space-y-2.5" role="tabpanel">
            {visibleItems.map((item, index) => <article key={`${item.name}-${index}`} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
              {item.imageUrl ? <img src={item.imageUrl} alt="" className="h-32 w-full object-cover" /> : null}
              <div className="flex items-start justify-between gap-3 p-3.5">
                <div className="min-w-0"><h3 className="break-words text-sm font-semibold text-stone-900">{item.name || "Dish name"}</h3>{item.description ? <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-stone-500">{item.description}</p> : null}
                  {item.dietaryTags?.length ? <div className="mt-2 flex flex-wrap gap-1">{item.dietaryTags.map((tag) => <span key={tag} className="rounded-full bg-[#eff3ec] px-2 py-0.5 text-[8px] font-semibold text-[#52664a]">{tag}</span>)}</div> : null}
                  {item.isAvailable === false ? <p className="mt-2 text-[9px] font-semibold text-stone-400">Currently unavailable</p> : null}
                </div>
                <div className="shrink-0 text-end"><span className="whitespace-nowrap text-xs font-bold text-stone-900">{currencyPrice(item)}</span>{restaurant.tableOrderingEnabled && item.isAvailable !== false ? <button type="button" onClick={() => changeQuantity(item.name, 1)} className="mt-2 block rounded-lg border border-stone-300 px-2 py-1 text-[9px] font-bold text-stone-700 hover:bg-stone-50">Add</button> : null}</div>
              </div>
            </article>)}
            {!visibleItems.length ? <div className="rounded-xl border border-dashed border-stone-300 p-5 text-center text-xs text-stone-400">Your dishes will appear here.</div> : null}
          </div>
        </section>
        {restaurant.address && mapHref ? <a href={mapHref} target="_blank" rel="noreferrer" className="block rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-center text-xs font-semibold text-stone-700">Directions · {restaurant.address}</a> : null}
      </div>
    </div>
    {restaurant.tableOrderingEnabled ? <div className="shrink-0 border-t border-stone-200 bg-white/95 p-3 shadow-[0_-8px_24px_rgba(28,25,23,0.08)] backdrop-blur">
      <div className="flex items-center gap-2"><button type="button" onClick={() => setOrderSheetOpen(true)} className="flex min-h-11 flex-1 items-center justify-between rounded-xl px-4 text-xs font-bold text-white" style={{ backgroundColor: accentColor }}><span>Table Order</span><span>{Object.values(quantities).reduce((sum, value) => sum + value, 0)} items</span></button>{restaurant.reservationsEnabled ? <button type="button" onClick={openReservation} className="min-h-11 rounded-xl border border-stone-300 bg-white px-3 text-[10px] font-bold text-stone-700">Reserve</button> : null}</div>
    </div> : null}
    {orderSheetOpen ? <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/45 sm:items-center sm:p-4" role="presentation" onClick={() => setOrderSheetOpen(false)}>
      <section role="dialog" aria-modal="true" aria-labelledby="restaurant-order-title" onClick={(event) => event.stopPropagation()} className="max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-[#fbfaf7] p-5 shadow-2xl sm:rounded-[28px]">
        <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-stone-300 sm:hidden" />
        <div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-stone-500">{brandName}</p><h2 id="restaurant-order-title" className="mt-1 text-xl font-semibold text-stone-900">Table order</h2></div><button type="button" onClick={() => setOrderSheetOpen(false)} aria-label="Close order sheet" className="grid h-9 w-9 place-items-center rounded-full border border-stone-200 bg-white text-lg">×</button></div>
        <label className="mt-4 block text-xs font-semibold text-stone-700">Table number<input type="number" min={restaurant.tableNumberFrom || 1} max={restaurant.tableNumberTo || undefined} defaultValue={restaurant.tableNumberFrom || 1} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm" /></label>
        <div className="mt-4 space-y-2">{cartItems.length ? cartItems.map((item) => <div key={item.name} className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-3"><div className="min-w-0"><p className="truncate text-xs font-semibold text-stone-800">{item.name}</p><p className="mt-0.5 text-[10px] text-stone-500">{currencyPrice(item)}</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => changeQuantity(item.name, -1)} className="grid h-7 w-7 place-items-center rounded-full border">−</button><span className="min-w-4 text-center text-xs font-bold">{quantities[item.name]}</span><button type="button" onClick={() => changeQuantity(item.name, 1)} className="grid h-7 w-7 place-items-center rounded-full border">+</button></div></div>) : <p className="rounded-xl border border-dashed border-stone-300 p-4 text-center text-xs text-stone-500">Choose a dish and add it to your table order.</p>}</div>
        <fieldset className="mt-4 rounded-xl bg-white p-3"><legend className="text-[10px] font-bold uppercase tracking-wide text-stone-500">Choose payment method</legend><div className="mt-2 space-y-1.5">{enabledPaymentMethods.map((method) => <label key={method.id} className="flex cursor-pointer items-start gap-2 rounded-lg border border-stone-100 p-2 text-[10px] text-stone-700"><input type="radio" name="restaurant-payment-method" checked={(selectedPaymentMethod?.id ?? "") === method.id} onChange={() => setSelectedPaymentMethodId(method.id)} className="mt-0.5 accent-stone-800" /><span><span className="font-semibold">{method.name}</span>{method.note ? <span className="mt-0.5 block text-stone-500">{method.note}</span> : method.link ? <span className="mt-0.5 block text-stone-500">Online checkout available</span> : null}</span></label>)}{!enabledPaymentMethods.length ? <span className="text-[10px] text-stone-400">Ask your concierge about payment.</span> : null}</div></fieldset>
        {restaurant.reservationNote ? <p className="mt-3 text-[10px] leading-4 text-stone-500">{restaurant.reservationNote}</p> : null}
        <button type="button" onClick={continueOrder} disabled={!cartItems.length} className="mt-4 min-h-11 w-full rounded-xl px-4 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50" style={{ backgroundColor: accentColor }}>{selectedPaymentMethod?.link ? "Pay now" : "Confirm order"}</button>
      </section>
    </div> : null}
    {preview ? <div className="flex h-6 shrink-0 items-center justify-center bg-slate-900"><span className="h-1 w-14 rounded-full bg-slate-500" /></div> : null}
  </div>;
}
