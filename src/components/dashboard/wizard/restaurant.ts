export type RestaurantMode = "SIGNATURE" | "BISTRO" | "COUNTER";
export type RestaurantMarket = "GLOBAL" | "ETHIOPIA" | "CUSTOM";

export type RestaurantPaymentMethod = {
  id: string;
  name: string;
  enabled: boolean;
  link: string;
  note: string;
};

export type RestaurantSettings = {
  tagline: string;
  heroImageUrl: string;
  cuisineTags: string[];
  styleTags: string[];
  serviceMode: RestaurantMode;
  hours: string;
  isOpen: boolean;
  dressCodeNote: string;
  tableCount: string;
  address: string;
  contactPhone: string;
  contactEmail: string;
  socialLinks: { platform: string; label: string; url: string }[];
  categoryOrder: string[];
  reservationsEnabled: boolean;
  reservationUrl: string;
  conciergePhone: string;
  reservationNote: string;
  tableOrderingEnabled: boolean;
  tableNumberFrom: string;
  tableNumberTo: string;
  paymentRegion: RestaurantMarket;
  paymentMethods: RestaurantPaymentMethod[];
  telegramNotifications: boolean;
  dashboardSoundNotifications: boolean;
  smsNotifications: boolean;
  centerLogo: boolean;
  badgeTemplate: string;
};

export const restaurantCategorySuggestions = [
  "Chef's Tasting",
  "Appetizers & Starters",
  "Mains",
  "Drinks & Wine",
  "Desserts",
] as const;

export const restaurantPaymentPresets: Record<Exclude<RestaurantMarket, "CUSTOM">, RestaurantPaymentMethod[]> = {
  GLOBAL: [
    { id: "card", name: "Card (Stripe / Apple Pay / Google Pay)", enabled: true, link: "", note: "" },
    { id: "paypal", name: "PayPal", enabled: false, link: "", note: "" },
    { id: "bank-invoice", name: "Bank Transfer / Invoice", enabled: false, link: "", note: "" },
    { id: "counter", name: "Pay at Counter", enabled: true, link: "", note: "" },
  ],
  ETHIOPIA: [
    { id: "telebirr", name: "Telebirr", enabled: true, link: "", note: "" },
    { id: "cbe-birr", name: "CBE Birr", enabled: false, link: "", note: "" },
    { id: "chapa", name: "Chapa", enabled: false, link: "", note: "" },
    { id: "counter", name: "Pay at Counter", enabled: true, link: "", note: "" },
  ],
};

export function emptyRestaurantSettings(): RestaurantSettings {
  return {
    tagline: "",
    heroImageUrl: "",
    cuisineTags: [],
    styleTags: [],
    serviceMode: "BISTRO",
    hours: "Daily · 11:00–22:00",
    isOpen: true,
    dressCodeNote: "",
    tableCount: "",
    address: "",
    contactPhone: "",
    contactEmail: "",
    socialLinks: [],
    categoryOrder: [...restaurantCategorySuggestions],
    reservationsEnabled: true,
    reservationUrl: "",
    conciergePhone: "",
    reservationNote: "",
    tableOrderingEnabled: true,
    tableNumberFrom: "1",
    tableNumberTo: "24",
    paymentRegion: "ETHIOPIA",
    paymentMethods: restaurantPaymentPresets.ETHIOPIA.map((method) => ({ ...method })),
    telegramNotifications: false,
    dashboardSoundNotifications: true,
    smsNotifications: false,
    centerLogo: true,
    badgeTemplate: "DINING",
  };
}
