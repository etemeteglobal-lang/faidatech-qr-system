export type RestaurantMode = "SIGNATURE" | "BISTRO" | "COUNTER";
export type RestaurantMarket = "GLOBAL" | "ETHIOPIA" | "CUSTOM";

/** Ready-made social/messaging presets (mirrors the vCard preset keys in model.ts). */
export type RestaurantSocialPreset = "telegram" | "whatsapp" | "linkedin" | "x" | "instagram" | "youtube" | "tiktok" | "meeting";

export const restaurantSocialPresets: RestaurantSocialPreset[] = ["telegram", "whatsapp", "linkedin", "x", "instagram", "youtube", "tiktok", "meeting"];

export const restaurantSocialLabels: Record<RestaurantSocialPreset, string> = {
  telegram: "Telegram",
  whatsapp: "WhatsApp",
  linkedin: "LinkedIn",
  x: "X / Twitter",
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  meeting: "Schedule / Meeting",
};

/** Curated dining brand identities. `primary` drives accent/QR-ink roles, `accent` the secondary color. */
export type RestaurantBrandPreset = {
  id: string;
  name: string;
  note: string;
  primary: string;
  accent: string;
  surface: string;
};

export const restaurantBrandPresets: RestaurantBrandPreset[] = [
  { id: "ethiopian-heritage", name: "Ethiopian Heritage", note: "Warm gold and deep green inspired by Ethiopian coffee ceremony.", primary: "#14532D", accent: "#D97706", surface: "#FBF7EE" },
  { id: "mediterranean-olive", name: "Mediterranean Olive", note: "Olive green and terracotta for sunlit coastal dining.", primary: "#3F6212", accent: "#C2410C", surface: "#F7F5EC" },
  { id: "japanese-minimal", name: "Japanese Minimal", note: "Charcoal ink with a vermilion accent and paper-white surfaces.", primary: "#1C1917", accent: "#DC2626", surface: "#FAFAF9" },
  { id: "french-bistro", name: "French Bistro", note: "Bordeaux and cream for classic Parisian bistro charm.", primary: "#7F1D1D", accent: "#B45309", surface: "#FBF6EC" },
  { id: "modern-grill", name: "Modern Grill & Steakhouse", note: "Ember orange on near-black for a bold grill-house feel.", primary: "#431407", accent: "#EA580C", surface: "#171412" },
  { id: "italian-trattoria", name: "Italian Trattoria", note: "Tomato red and basil green with warm cream.", primary: "#991B1B", accent: "#15803D", surface: "#FDF8EE" },
  { id: "indian-spice", name: "Indian Spice Route", note: "Saffron and marigold over deep plum-brown.", primary: "#7C2D12", accent: "#F59E0B", surface: "#FFF7ED" },
  { id: "nordic-scandi", name: "Nordic Scandinavian", note: "Slate blue and soft sage on airy off-white.", primary: "#334155", accent: "#65A30D", surface: "#F8FAFC" },
  { id: "sushi-tokyo", name: "Tokyo Sushi Bar", note: "Indigo navy with gold detailing, quiet and precise.", primary: "#1E3A5F", accent: "#C9A227", surface: "#F6F7F9" },
  { id: "coastal-seafood", name: "Coastal Seafood", note: "Deep sea teal with coral for fresh shoreline dining.", primary: "#115E59", accent: "#F97316", surface: "#EFFAF8" },
  { id: "royal-luxury", name: "Royal Luxury", note: "Midnight navy and champagne gold for fine dining.", primary: "#111827", accent: "#C9A227", surface: "#F9F7F1" },
  { id: "garden-fresh", name: "Garden Fresh / Vegan", note: "Leaf green and lime for bright plant-led menus.", primary: "#166534", accent: "#84CC16", surface: "#F4FBEF" },
];

export function restaurantBrandPresetById(id: string): RestaurantBrandPreset | undefined {
  return restaurantBrandPresets.find((preset) => preset.id === id);
}

export type RestaurantPaymentMethod = {
  id: string;
  name: string;
  enabled: boolean;
  link: string;
  note: string;
};

export type RestaurantPromoBanner = {
  title: string;
  text: string;
  imageUrl: string;
  link: string;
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
  /** Ready-made social/messaging handles (username, phone, or full URL). Optional for backward compatibility. */
  socialProfiles?: Partial<Record<RestaurantSocialPreset, string>>;
  /** Explicit per-network visibility on the main restaurant page; all remain available in the drawer. */
  socialMainPage?: Partial<Record<RestaurantSocialPreset, boolean>>;
  /** Custom links beyond the ready presets (legacy repeater rows kept as custom links). */
  customSocialLinks?: { platform: string; label: string; url: string }[];
  /** Chosen brand identity preset id, or "custom" when the pickers were edited manually. */
  brandPresetId?: string;
  /** Custom primary/accent colors for the restaurant brand identity. */
  brandPrimaryColor?: string;
  brandAccentColor?: string;
  brandSurfaceColor?: string;
  /** Preferred text ink; preview falls back to a contrasting ink when this choice is unsafe. */
  brandTextColor?: string;
  /** Optional horizontal promo/ad slides shown below the public menu. */
  promoBanners: RestaurantPromoBanner[];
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
    socialProfiles: {},
    socialMainPage: {},
    customSocialLinks: [],
    brandPresetId: "ethiopian-heritage",
    brandPrimaryColor: "#14532D",
    brandAccentColor: "#D97706",
    brandSurfaceColor: "#FBF7EE",
    brandTextColor: "#292524",
    promoBanners: [],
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
