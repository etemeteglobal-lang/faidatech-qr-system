import { emptyCafeSettings, type CafeSettings } from "./cafe";
import { restaurantBrandPresets, restaurantPaymentPresets } from "./restaurant";

/** Catering & Event Food Service extends the cafe settings with booking fields. */
export type CateringSettings = CafeSettings & {
  bookingNote: string;
  bookingPhone: string;
  minGuests: string;
  maxGuests: string;
  tastingEnabled: boolean;
  tastingNote: string;
  equipmentRentalEnabled: boolean;
  rentalNote: string;
  serviceAreaNote: string;
};

export const cateringCategorySuggestions = ["Buffet Menus", "Canapés & Starters", "Mains & Carvery", "Desserts & Cakes", "Drinks & Bar Service"] as const;
export const cateringTagSuggestions = ["Weddings & Events", "Corporate Catering", "Tastings Available", "Full-Service Setup", "Custom Menus"] as const;
export const cateringBrandPresets = restaurantBrandPresets;
export const cateringBrandPresetById = (id: string) => restaurantBrandPresets.find((preset) => preset.id === id);
export const cateringPaymentPresets = restaurantPaymentPresets;

export function emptyCateringSettings(): CateringSettings {
  return {
    ...emptyCafeSettings(),
    tagline: "",
    heroImageUrl: "",
    vibeTags: [],
    hours: "Mon–Sat · 08:00–20:00",
    tableOrderingEnabled: false,
    tableNumberFrom: "",
    tableNumberTo: "",
    pickupEnabled: false,
    takeawayEnabled: false,
    callBaristaEnabled: false,
    sharedTableEnabled: false,
    baristaStatusEnabled: false,
    baristaStatus: "Preparing tastings",
    brandPrimaryColor: "#14532D",
    brandAccentColor: "#C9A227",
    brandSurfaceColor: "#F9F7F1",
    brandTextColor: "#111827",
    badgeTemplate: "CATERING",
    categoryOrder: [...cateringCategorySuggestions],
    bookingNote: "",
    bookingPhone: "",
    minGuests: "",
    maxGuests: "",
    tastingEnabled: true,
    tastingNote: "",
    equipmentRentalEnabled: false,
    rentalNote: "",
    serviceAreaNote: "",
  };
}
