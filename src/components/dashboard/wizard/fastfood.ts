import { emptyCafeSettings, type CafeSettings } from "./cafe";
import { restaurantBrandPresets, restaurantPaymentPresets } from "./restaurant";

/** Fast Food & Takeaway extends the cafe settings with quick-service fields. */
export type FastFoodSettings = CafeSettings & {
  pickupWindowNote: string;
  deliveryEnabled: boolean;
  deliveryAreaNote: string;
  comboDealsEnabled: boolean;
  comboNote: string;
  driveThruEnabled: boolean;
};

export const fastFoodCategorySuggestions = ["Burgers & Sandwiches", "Pizza & Flatbreads", "Fried Chicken & Wings", "Combos & Family Meals", "Sides & Shakes"] as const;
export const fastFoodTagSuggestions = ["Ready in Minutes", "Family Combos", "Late Night", "Drive-Thru", "Spicy Specials"] as const;
export const fastFoodBrandPresets = restaurantBrandPresets;
export const fastFoodBrandPresetById = (id: string) => restaurantBrandPresets.find((preset) => preset.id === id);
export const fastFoodPaymentPresets = restaurantPaymentPresets;

export function emptyFastFoodSettings(): FastFoodSettings {
  return {
    ...emptyCafeSettings(),
    tagline: "",
    heroImageUrl: "",
    vibeTags: [],
    hours: "Daily · 10:00–23:00",
    tableOrderingEnabled: false,
    tableNumberFrom: "",
    tableNumberTo: "",
    pickupEnabled: true,
    takeawayEnabled: true,
    callBaristaEnabled: false,
    sharedTableEnabled: false,
    baristaStatusEnabled: false,
    baristaStatus: "Preparing your order",
    brandPrimaryColor: "#991B1B",
    brandAccentColor: "#F59E0B",
    brandSurfaceColor: "#FFF7ED",
    brandTextColor: "#450A0A",
    badgeTemplate: "FASTFOOD",
    categoryOrder: [...fastFoodCategorySuggestions],
    pickupWindowNote: "",
    deliveryEnabled: true,
    deliveryAreaNote: "",
    comboDealsEnabled: true,
    comboNote: "",
    driveThruEnabled: false,
  };
}
