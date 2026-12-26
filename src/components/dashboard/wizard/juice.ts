import { emptyCafeSettings, type CafeSettings } from "./cafe";
import { restaurantBrandPresets, restaurantPaymentPresets } from "./restaurant";

/** Juice Bar & Smoothie Shop extends the cafe settings with fresh-drink fields. */
export type JuiceSettings = CafeSettings & {
  freshSqueezeNote: string;
  subscriptionEnabled: boolean;
  subscriptionNote: string;
  detoxProgramEnabled: boolean;
  detoxNote: string;
  deliveryEnabled: boolean;
  deliveryNote: string;
};

export const juiceCategorySuggestions = ["Fresh Juices", "Smoothies & Shakes", "Detox & Wellness", "Iced Teas & Coolers", "Fruit Bowls & Bites"] as const;
export const juiceTagSuggestions = ["Cold-Pressed Daily", "No Added Sugar", "Detox Programs", "Protein Boost", "100% Natural"] as const;
export const juiceBrandPresets = restaurantBrandPresets;
export const juiceBrandPresetById = (id: string) => restaurantBrandPresets.find((preset) => preset.id === id);
export const juicePaymentPresets = restaurantPaymentPresets;

export function emptyJuiceSettings(): JuiceSettings {
  return {
    ...emptyCafeSettings(),
    tagline: "",
    heroImageUrl: "",
    vibeTags: [],
    hours: "Daily · 07:00–21:00",
    tableOrderingEnabled: false,
    tableNumberFrom: "",
    tableNumberTo: "",
    pickupEnabled: true,
    takeawayEnabled: true,
    callBaristaEnabled: false,
    sharedTableEnabled: false,
    baristaStatusEnabled: false,
    baristaStatus: "Blending fresh orders",
    brandPrimaryColor: "#166534",
    brandAccentColor: "#F59E0B",
    brandSurfaceColor: "#F0FDF4",
    brandTextColor: "#14532D",
    badgeTemplate: "JUICE",
    categoryOrder: [...juiceCategorySuggestions],
    freshSqueezeNote: "",
    subscriptionEnabled: false,
    subscriptionNote: "",
    detoxProgramEnabled: false,
    detoxNote: "",
    deliveryEnabled: true,
    deliveryNote: "",
  };
}
