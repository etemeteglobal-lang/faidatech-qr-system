export type CafeMarket = "GLOBAL" | "ETHIOPIA" | "CUSTOM";
export type CafeModifier = { group: string; options: string[]; required?: boolean };
export type CafePaymentMethod = { id: string; name: string; enabled: boolean; link: string; note: string };
export type CafeSettings = {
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
};

export const cafeVibeSuggestions = ["Specialty Coffee", "Ethiopian Roast", "Workspace Friendly", "House Bakery", "Outdoor Seating"] as const;
export const cafeCategorySuggestions = ["Espresso Bar", "Brewed Coffee", "Tea & Refreshments", "Pastries", "Breakfast & Light Bites"] as const;

export function emptyCafeSettings(): CafeSettings {
  return {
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
  };
}
