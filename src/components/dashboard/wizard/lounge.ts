import { emptyCafeSettings, type CafeSettings } from "./cafe";
import { restaurantBrandPresets, restaurantPaymentPresets } from "./restaurant";

/** Lounge, Bar & Wine extends the cafe settings with evening-service fields. */
export type LoungeSettings = CafeSettings & {
  happyHourEnabled: boolean;
  happyHourNote: string;
  liveMusicNote: string;
  bottleServiceEnabled: boolean;
  bottleServiceNote: string;
  ageNote: string;
};

export const loungeCategorySuggestions = ["Signature Cocktails", "Wine & Bubbly", "Spirits & Classics", "Tapas & Light Bites", "Desserts & Coffee"] as const;
export const loungeTagSuggestions = ["Sunset Lounge", "Live Music", "Craft Cocktails", "Wine Selection", "Rooftop Evenings"] as const;
export const loungeBrandPresets = restaurantBrandPresets;
export const loungeBrandPresetById = (id: string) => restaurantBrandPresets.find((preset) => preset.id === id);
export const loungePaymentPresets = restaurantPaymentPresets;

export function emptyLoungeSettings(): LoungeSettings {
  return {
    ...emptyCafeSettings(),
    tagline: "",
    heroImageUrl: "",
    vibeTags: [],
    hours: "Daily · 16:00–01:00",
    tableOrderingEnabled: true,
    tableNumberFrom: "1",
    tableNumberTo: "20",
    pickupEnabled: false,
    takeawayEnabled: false,
    callBaristaEnabled: false,
    sharedTableEnabled: true,
    baristaStatusEnabled: false,
    baristaStatus: "Now pouring",
    brandPrimaryColor: "#111827",
    brandAccentColor: "#C9A227",
    brandSurfaceColor: "#F9F7F1",
    brandTextColor: "#111827",
    badgeTemplate: "LOUNGE",
    categoryOrder: [...loungeCategorySuggestions],
    happyHourEnabled: true,
    happyHourNote: "",
    liveMusicNote: "",
    bottleServiceEnabled: false,
    bottleServiceNote: "",
    ageNote: "",
  };
}
