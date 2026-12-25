import { emptyRestaurantSettings, restaurantBrandPresetById, restaurantBrandPresets, restaurantPaymentPresets, restaurantSocialLabels, restaurantSocialPresets, type RestaurantSettings, type RestaurantMode, type RestaurantPaymentMethod, type RestaurantSocialPreset } from "./restaurant";

export type CafeMarket = "GLOBAL" | "ETHIOPIA" | "CUSTOM";
export type CafeModifier = { group: string; options: string[]; required?: boolean };
export type CafeMode = RestaurantMode;
export type CafePaymentMethod = RestaurantPaymentMethod;
export type CafeSocialPreset = RestaurantSocialPreset;
export type CafeSettings = RestaurantSettings & {
  tagline: string;
  heroImageUrl: string;
  vibeTags: string[];
  hours: string;
  isOpen: boolean;
  tableCount: string;
  address: string;
  contactPhone: string;
  contactEmail: string;
  socialMainPage: Record<string, boolean>;
  wifiEnabled: boolean;
  wifiSsid: string;
  wifiPassword: string;
  categoryOrder: string[];
  sortMode: "featured" | "popular" | "price-low" | "price-high";
  tableOrderingEnabled: boolean;
  tableNumberFrom: string;
  tableNumberTo: string;
  pickupEnabled: boolean;
  takeawayEnabled: boolean;
  callBaristaEnabled: boolean;
  paymentRegion: CafeMarket;
  paymentMethods: CafePaymentMethod[];
  telegramNotifications: boolean;
  dashboardSoundNotifications: boolean;
  smsNotifications: boolean;
  brandPrimaryColor: string;
  brandAccentColor: string;
  brandSurfaceColor: string;
  brandTextColor: string;
  promoBanners: { title: string; text: string; imageUrl: string; link: string }[];
  centerLogo: boolean;
  badgeTemplate: string;
  countryRegion: string;
  currency: string;
  moodFilter: string;
  moodFilters: string[];
  sharedTableEnabled: boolean;
  baristaStatusEnabled: boolean;
  baristaStatus: string;
  baristaNote: string;
  communityCards: { title: string; text: string; link: string }[];
};

export const cafeVibeSuggestions = ["Specialty Coffee", "Ethiopian Roast", "Workspace Friendly", "House Bakery", "Outdoor Seating"] as const;
export const cafeCategorySuggestions = ["Espresso Bar", "Brewed Coffee", "Tea & Refreshments", "Pastries", "Breakfast & Light Bites"] as const;
export const cafeBrandPresets = restaurantBrandPresets;
export const cafeBrandPresetById = restaurantBrandPresetById;
export const cafePaymentPresets = restaurantPaymentPresets;
export const cafeSocialLabels = restaurantSocialLabels;
export const cafeSocialPresets = restaurantSocialPresets;

export function emptyCafeSettings(): CafeSettings {
  return {
    ...emptyRestaurantSettings(),
    tagline: "",
    heroImageUrl: "",
    vibeTags: [],
    hours: "Daily · 07:00–20:00",
    isOpen: true,
    tableCount: "",
    address: "",
    contactPhone: "",
    contactEmail: "",
    socialMainPage: {},
    wifiEnabled: false,
    wifiSsid: "",
    wifiPassword: "",
    categoryOrder: [...cafeCategorySuggestions],
    sortMode: "featured",
    tableOrderingEnabled: true,
    tableNumberFrom: "1",
    tableNumberTo: "24",
    pickupEnabled: true,
    takeawayEnabled: true,
    callBaristaEnabled: true,
    paymentRegion: "ETHIOPIA",
    paymentMethods: [
      { id: "telebirr", name: "Telebirr", enabled: true, link: "", note: "" },
      { id: "cbe-birr", name: "CBE Birr", enabled: false, link: "", note: "" },
      { id: "chapa", name: "Chapa", enabled: false, link: "", note: "" },
      { id: "counter", name: "Pay at Counter", enabled: true, link: "", note: "" },
    ],
    telegramNotifications: false,
    dashboardSoundNotifications: true,
    smsNotifications: false,
    brandPrimaryColor: "#5B341E",
    brandAccentColor: "#C47A44",
    brandSurfaceColor: "#FFF8EF",
    brandTextColor: "#2D211B",
    promoBanners: [],
    centerLogo: true,
    badgeTemplate: "COFFEE",
    countryRegion: "ET",
    currency: "ETB",
    moodFilter: "",
    moodFilters: [],
    sharedTableEnabled: false,
    baristaStatusEnabled: false,
    baristaStatus: "Preparing orders",
    baristaNote: "",
    communityCards: [],
  };
}
