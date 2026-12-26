import { emptyCafeSettings, type CafeSettings } from "./cafe";
import { restaurantBrandPresets, restaurantPaymentPresets } from "./restaurant";

/** Bakery & Pastry extends the cafe settings with fresh-bake specific fields. */
export type BakerySettings = CafeSettings & {
  freshBatchNote: string;
  preorderEnabled: boolean;
  preorderLeadHours: string;
  preorderPhone: string;
  customCakeEnabled: boolean;
  cakeOrderNote: string;
  deliveryEnabled: boolean;
  deliveryNote: string;
};

export const bakeryCategorySuggestions = ["Breads & Loaves", "Pastries & Viennoiserie", "Cakes & Tortes", "Cookies & Petit Fours", "Seasonal Specials"] as const;
export const bakeryTagSuggestions = ["Fresh from the Oven", "Sourdough", "Custom Cakes", "Same-Day Pickup", "Ethiopian Classics"] as const;
export const bakeryBrandPresets = restaurantBrandPresets;
export const bakeryBrandPresetById = (id: string) => restaurantBrandPresets.find((preset) => preset.id === id);
export const bakeryPaymentPresets = restaurantPaymentPresets;

export function emptyBakerySettings(): BakerySettings {
  return {
    ...emptyCafeSettings(),
    tagline: "",
    heroImageUrl: "",
    vibeTags: [],
    hours: "Daily · 07:00–19:00",
    tableOrderingEnabled: false,
    tableNumberFrom: "",
    tableNumberTo: "",
    pickupEnabled: true,
    takeawayEnabled: true,
    callBaristaEnabled: false,
    sharedTableEnabled: false,
    baristaStatusEnabled: false,
    baristaStatus: "Fresh batch in the oven",
    brandPrimaryColor: "#7C2D12",
    brandAccentColor: "#D97706",
    brandSurfaceColor: "#FFF7ED",
    brandTextColor: "#431407",
    badgeTemplate: "BAKERY",
    categoryOrder: [...bakeryCategorySuggestions],
    freshBatchNote: "",
    preorderEnabled: true,
    preorderLeadHours: "24",
    preorderPhone: "",
    customCakeEnabled: true,
    cakeOrderNote: "",
    deliveryEnabled: false,
    deliveryNote: "",
  };
}
