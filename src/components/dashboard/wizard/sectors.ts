import { emptyCafeSettings, type CafeSettings } from "./cafe";
import { restaurantBrandPresets, restaurantPaymentPresets } from "./restaurant";

export type DynamicAttributes = {
  filters?: string[];
  variants?: Record<string, string[]>;
  slots?: Record<string, string[]>;
  checklists?: Record<string, boolean>;
  depositIntent?: boolean;
};

/** Shared-shell settings for the 33 remaining sectors. Each sector extends CafeSettings
 * with its own fields (kept distinct in payload schemas) while reusing the Cafe 4-step
 * builder skeleton and CafeLivePreview public chrome. Food sectors keep their own files. */
export type SectorSettingsExtras = { [key: string]: string | boolean | string[] | DynamicAttributes | { title: string; text: string; imageUrl: string; link: string }[] | { title: string; text: string; link: string }[] | Record<string, boolean> | Record<string, string> | { id: string; name: string; enabled: boolean; link: string; note: string }[] | { platform: string; label: string; url: string }[] };

export type SectorSettings = CafeSettings & SectorSettingsExtras;

export type RemainingSectorId =
  | "beauty-salon-spa"
  | "barbershop-grooming"
  | "gym-fitness-center"
  | "yoga-pilates-studio"
  | "dental-clinic-care"
  | "medical-clinic-specialist"
  | "pharmacy-medical-supplies"
  | "optical-eyewear-shop"
  | "boutique-clothing-store"
  | "footwear-accessories"
  | "electronics-mobile-shop"
  | "supermarket-grocery"
  | "cosmetics-perfume-skincare"
  | "furniture-home-decor"
  | "hardware-construction"
  | "bookstore-stationery-gifts"
  | "jewelry-watch-shop"
  | "hotel-resort"
  | "guesthouse-bnb"
  | "tour-travel-agency"
  | "car-rental-shuttle"
  | "auto-service-garage"
  | "car-wash-detailing"
  | "phone-laptop-repair"
  | "home-maintenance"
  | "cleaning-housekeeping"
  | "printing-design-copy"
  | "event-planner-decoration"
  | "photography-videography"
  | "training-academy-tutoring"
  | "laundry-dry-cleaning"
  | "pet-care-veterinary"
  | "custom-business-other"
  ;

export type SectorDomain = "beauty-wellness" | "medical-care" | "fitness" | "hospitality" | "retail" | "professional-services" | "auto-home-services" | "events-creative" | "education" | "custom";

export type RemainingSectorConfig = {
  id: RemainingSectorId;
  domain: SectorDomain;
  /** Builder copy (non-food sectors never show cafe wording). */
  builder: {
    identityTitle: string; nameLabel: string; namePlaceholder: string; taglinePlaceholder: string;
    brandTitle: string; brandNote: string; vibeLabel: string; heroPlaceholder: string;
    serviceModeTitle: string; serviceModes: readonly { id: string; title: string; note: string }[];
    categoriesTitle: string; categoriesNote: string; itemEyebrow: string; itemNameLabel: string; itemNamePlaceholder: string;
    itemDescriptionPlaceholder: string; itemTagsLabel: string; itemOptionsLabel: string; itemOptions: readonly string[];
    itemTagGroups: readonly { label: string; options: readonly string[] }[];
    serviceTitle: string; serviceNote: string; primaryActionLabel: string; secondaryActionLabel: string; callActionLabel: string;
    statusToggleLabel: string; statusLabel: string; statusPlaceholder: string; statusNotePlaceholder: string;
    communityTitle: string; communityNote: string; communityPlaceholder: string;
    checklistIdentity: string; checklistService: string; publishLabel: string; centerLogoLabel: string;
    showWifi: boolean; showTableControls: boolean; showDietaryTags: boolean;
  };
  label: string;
  badgeTemplate: string;
  hours: string;
  brandPrimaryColor: string;
  brandAccentColor: string;
  brandSurfaceColor: string;
  brandTextColor: string;
  categorySuggestions: readonly string[];
  tagSuggestions: readonly string[];
  baristaStatus: string;
  ctaLabel: string;
  orderLabel: string;
  pickupLabel: string;
  callLabel: string;
  statusLabel: string;
  communityLabel: string;
  menuTitle: string;
  menuEyebrow: string;
  extras: readonly { key: string; label: string; kind: "note" | "toggleNote"; description?: string }[];
};

export const remainingSectorBrandPresets = restaurantBrandPresets;
export const remainingSectorPaymentPresets = restaurantPaymentPresets;

export const remainingSectorConfigs: Record<RemainingSectorId, RemainingSectorConfig> = {
  "beauty-salon-spa": {
    id: "beauty-salon-spa", label: "Beauty Salon & Spa",
    domain: "beauty-wellness",
    builder: { identityTitle: "Beauty identity", nameLabel: "Beauty Salon name", namePlaceholder: "e.g. Beauty Salon & Spa", taglinePlaceholder: "A short line visitors see first", brandTitle: "Beauty Salon & Spa brand identity", brandNote: "Choose a curated identity for your beauty salon & spa style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Beauty Salon highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Appointments", note: "By appointment, with walk-ins when chairs are free." }, { id: "mode1", title: "Walk-ins & bookings", note: "Walk-ins welcome alongside booked appointments." }, { id: "mode2", title: "Packages", note: "Service packages and bridal / group bookings." }], categoriesTitle: "Service categories", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service name", itemNamePlaceholder: "e.g. Service name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Specialities", itemOptionsLabel: "Service options", itemOptions: ["Stylist / specialist", "Duration", "Add-on treatment"], itemTagGroups: [{ label: "Specialities", options: ["Hair Studio", "Skin Care", "Nail Art", "Spa Rituals"] }], serviceTitle: "Booking & services", serviceNote: "These actions appear on your public page. Book Appointment is the main visitor action.", primaryActionLabel: "Book Appointment", secondaryActionLabel: "Walk-ins Welcome", callActionLabel: "Call Salon", statusToggleLabel: "Live salon status", statusLabel: "Salon status", statusPlaceholder: "Stylists available now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Beauty Salon & Spa updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Beauty identity", checklistService: "Booking & services enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "BEAUTY", hours: "Mon–Sat · 08:00–20:00",
    brandPrimaryColor: "#831843", brandAccentColor: "#DB2777", brandSurfaceColor: "#FDF2F8", brandTextColor: "#500724",
    categorySuggestions: ["Hair Services", "Skin & Facials", "Nails & Lashes", "Spa & Massage", "Bridal Packages"],
    tagSuggestions: ["Hair Studio", "Skin Care", "Nail Art", "Spa Rituals", "Bridal Beauty"],
    baristaStatus: "Stylists available now",
    ctaLabel: "View Services", orderLabel: "Book Appointment", pickupLabel: "Walk-ins Welcome", callLabel: "Call Salon",
    statusLabel: "Salon status", communityLabel: "Community at the salon", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "appointmentNote", label: "appointment note", kind: "note" }, { key: "walkInEnabled", label: "Walk-ins welcome", kind: "toggleNote", description: "Accept walk-in clients alongside bookings." }, { key: "specialistNote", label: "specialist note", kind: "note" }],
  },
  "barbershop-grooming": {
    id: "barbershop-grooming", label: "Barbershop & Grooming",
    domain: "beauty-wellness",
    builder: { identityTitle: "Beauty identity", nameLabel: "Barbershop name", namePlaceholder: "e.g. Barbershop & Grooming", taglinePlaceholder: "A short line visitors see first", brandTitle: "Barbershop & Grooming brand identity", brandNote: "Choose a curated identity for your barbershop & grooming style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Barbershop highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Appointments", note: "By appointment, with walk-ins when chairs are free." }, { id: "mode1", title: "Walk-ins & bookings", note: "Walk-ins welcome alongside booked appointments." }, { id: "mode2", title: "Packages", note: "Service packages and bridal / group bookings." }], categoriesTitle: "Service categories", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service name", itemNamePlaceholder: "e.g. Service name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Specialities", itemOptionsLabel: "Service options", itemOptions: ["Stylist / specialist", "Duration", "Add-on treatment"], itemTagGroups: [{ label: "Specialities", options: ["Hair Studio", "Skin Care", "Nail Art", "Spa Rituals"] }], serviceTitle: "Booking & services", serviceNote: "These actions appear on your public page. Book a Chair is the main visitor action.", primaryActionLabel: "Book a Chair", secondaryActionLabel: "Walk-ins Welcome", callActionLabel: "Call Barbershop", statusToggleLabel: "Live barbershop status", statusLabel: "Barbershop status", statusPlaceholder: "Chairs available now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Barbershop & Grooming updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Beauty identity", checklistService: "Booking & services enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "BARBER", hours: "Mon–Sat · 08:00–21:00",
    brandPrimaryColor: "#111827", brandAccentColor: "#B45309", brandSurfaceColor: "#F8F7F4", brandTextColor: "#111827",
    categorySuggestions: ["Haircuts", "Shaves & Beard Care", "Kids Cuts", "Grooming Packages", "Hair Colour"],
    tagSuggestions: ["Classic Cuts", "Hot Towel Shave", "Beard Trim", "Walk-ins Welcome", "Master Barbers"],
    baristaStatus: "Chairs available now",
    ctaLabel: "View Services", orderLabel: "Book a Chair", pickupLabel: "Walk-ins Welcome", callLabel: "Call Barbershop",
    statusLabel: "Barbershop status", communityLabel: "Community at the barbershop", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "walkInEnabled", label: "Walk-ins welcome", kind: "toggleNote", description: "Accept walk-ins alongside appointments." }, { key: "barberNote", label: "barber note", kind: "note" }],
  },
  "gym-fitness-center": {
    id: "gym-fitness-center", label: "Gym & Fitness Center",
    domain: "fitness",
    builder: { identityTitle: "Studio identity", nameLabel: "Gym name", namePlaceholder: "e.g. Gym & Fitness Center", taglinePlaceholder: "A short line visitors see first", brandTitle: "Gym & Fitness Center brand identity", brandNote: "Choose a curated identity for your gym & fitness center style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Gym highlights", heroPlaceholder: "Wide photo of your space or signature plan / class", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Membership", note: "Ongoing membership with full facility access." }, { id: "mode1", title: "Class packs", note: "Book classes or training sessions individually." }, { id: "mode2", title: "Trial first", note: "Start with a free trial, then choose a plan." }], categoriesTitle: "Plans & classes", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PLAN / CLASS", itemNameLabel: "Plan or class name", itemNamePlaceholder: "e.g. Plan or class name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Training tags", itemOptionsLabel: "Plan / Class options", itemOptions: ["Level", "Duration", "Class size"], itemTagGroups: [{ label: "Training tags", options: ["All levels welcome", "Personal training", "Group classes"] }], serviceTitle: "Memberships & classes", serviceNote: "These actions appear on your public page. Join Now is the main visitor action.", primaryActionLabel: "Join Now", secondaryActionLabel: "Book a Class", callActionLabel: "Call Studio", statusToggleLabel: "Live studio status", statusLabel: "Studio status", statusPlaceholder: "Open for workouts", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Gym & Fitness Center updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Studio identity", checklistService: "Memberships & classes enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "GYM", hours: "Daily · 05:00–23:00",
    brandPrimaryColor: "#052E16", brandAccentColor: "#16A34A", brandSurfaceColor: "#F0FDF4", brandTextColor: "#052E16",
    categorySuggestions: ["Memberships", "Personal Training", "Group Classes", "Nutrition Plans", "Recovery & Spa"],
    tagSuggestions: ["Strength Training", "Cardio Zone", "Personal Training", "Group Classes", "Open Early & Late"],
    baristaStatus: "Open for workouts",
    ctaLabel: "View Plans & Classes", orderLabel: "Join Now", pickupLabel: "Book a Class", callLabel: "Call Studio",
    statusLabel: "Studio status", communityLabel: "Community here", menuTitle: "Plans & Classes", menuEyebrow: "OUR OFFERINGS",
    extras: [{ key: "trialNote", label: "trial note", kind: "note" }, { key: "membershipNote", label: "membership note", kind: "note" }, { key: "trainerNote", label: "trainer note", kind: "note" }],
  },
  "yoga-pilates-studio": {
    id: "yoga-pilates-studio", label: "Yoga, Pilates & Wellness Studio",
    domain: "fitness",
    builder: { identityTitle: "Studio identity", nameLabel: "Yoga name", namePlaceholder: "e.g. Yoga, Pilates & Wellness Studio", taglinePlaceholder: "A short line visitors see first", brandTitle: "Yoga, Pilates & Wellness Studio brand identity", brandNote: "Choose a curated identity for your yoga, pilates & wellness studio style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Yoga, Pilates highlights", heroPlaceholder: "Wide photo of your space or signature plan / class", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Membership", note: "Ongoing membership with full facility access." }, { id: "mode1", title: "Class packs", note: "Book classes or training sessions individually." }, { id: "mode2", title: "Trial first", note: "Start with a free trial, then choose a plan." }], categoriesTitle: "Plans & classes", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PLAN / CLASS", itemNameLabel: "Plan or class name", itemNamePlaceholder: "e.g. Plan or class name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Training tags", itemOptionsLabel: "Plan / Class options", itemOptions: ["Level", "Duration", "Class size"], itemTagGroups: [{ label: "Training tags", options: ["All levels welcome", "Personal training", "Group classes"] }], serviceTitle: "Memberships & classes", serviceNote: "These actions appear on your public page. Join Now is the main visitor action.", primaryActionLabel: "Join Now", secondaryActionLabel: "Book a Class", callActionLabel: "Call Studio", statusToggleLabel: "Live studio status", statusLabel: "Studio status", statusPlaceholder: "Classes in session", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Yoga, Pilates & Wellness Studio updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Studio identity", checklistService: "Memberships & classes enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "YOGA", hours: "Daily · 06:00–21:00",
    brandPrimaryColor: "#134E4A", brandAccentColor: "#0D9488", brandSurfaceColor: "#F0FDFA", brandTextColor: "#042F2E",
    categorySuggestions: ["Yoga Classes", "Pilates Sessions", "Meditation & Breathwork", "Private Sessions", "Wellness Retreats"],
    tagSuggestions: ["Morning Yoga", "Pilates Reformer", "Mindfulness", "All Levels Welcome", "Sunrise Sessions"],
    baristaStatus: "Classes in session",
    ctaLabel: "View Plans & Classes", orderLabel: "Join Now", pickupLabel: "Book a Class", callLabel: "Call Studio",
    statusLabel: "Studio status", communityLabel: "Community here", menuTitle: "Plans & Classes", menuEyebrow: "OUR OFFERINGS",
    extras: [{ key: "classScheduleNote", label: "class Schedule note", kind: "note" }, { key: "trialClassEnabled", label: "Free trial class", kind: "toggleNote", description: "Offer a first trial class for new members." }, { key: "matRentalNote", label: "mat Rental note", kind: "note" }],
  },
  "dental-clinic-care": {
    id: "dental-clinic-care", label: "Dental Clinic & Oral Care",
    domain: "medical-care",
    builder: { identityTitle: "Clinic identity", nameLabel: "Dental Clinic name", namePlaceholder: "e.g. Dental Clinic & Oral Care", taglinePlaceholder: "A short line visitors see first", brandTitle: "Dental Clinic & Oral Care brand identity", brandNote: "Choose a curated identity for your dental clinic & oral care style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Dental Clinic highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Appointments", note: "Booked consultations and treatments." }, { id: "mode1", title: "Walk-ins & appointments", note: "Walk-ins welcome alongside appointments." }, { id: "mode2", title: "Consultation first", note: "Start with a consultation, then book treatment." }], categoriesTitle: "Services & treatments", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service / treatment name", itemNamePlaceholder: "e.g. Service / treatment name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Care tags", itemOptionsLabel: "Service options", itemOptions: ["Practitioner", "Duration", "Follow-up included"], itemTagGroups: [{ label: "Care tags", options: ["Licensed practitioners", "Family friendly", "Same-day appointments"] }], serviceTitle: "Appointments & services", serviceNote: "These actions appear on your public page. Book Appointment is the main visitor action.", primaryActionLabel: "Book Appointment", secondaryActionLabel: "Walk-ins Welcome", callActionLabel: "Call Clinic", statusToggleLabel: "Live clinic status", statusLabel: "Clinic status", statusPlaceholder: "Appointments today", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Dental Clinic & Oral Care updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Clinic identity", checklistService: "Appointments & services enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "DENTAL", hours: "Mon–Sat · 08:00–20:00",
    brandPrimaryColor: "#0C4A6E", brandAccentColor: "#0284C7", brandSurfaceColor: "#F0F9FF", brandTextColor: "#082F49",
    categorySuggestions: ["General Dentistry", "Cosmetic Dentistry", "Orthodontics", "Implants & Surgery", "Checkups & Cleaning"],
    tagSuggestions: ["Gentle Care", "Whitening", "Implants", "Braces", "Family Dentistry"],
    baristaStatus: "Appointments today",
    ctaLabel: "View Services", orderLabel: "Book Appointment", pickupLabel: "Walk-ins Welcome", callLabel: "Call Clinic",
    statusLabel: "Clinic status", communityLabel: "Care at our clinic", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "appointmentNote", label: "appointment note", kind: "note" }, { key: "emergencyNote", label: "emergency note", kind: "note" }, { key: "insuranceNote", label: "insurance note", kind: "note" }],
  },
  "medical-clinic-specialist": {
    id: "medical-clinic-specialist", label: "Medical Clinic & Specialist Center",
    domain: "medical-care",
    builder: { identityTitle: "Clinic identity", nameLabel: "Medical Clinic name", namePlaceholder: "e.g. Medical Clinic & Specialist Center", taglinePlaceholder: "A short line visitors see first", brandTitle: "Medical Clinic & Specialist Center brand identity", brandNote: "Choose a curated identity for your medical clinic & specialist center style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Medical Clinic highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Appointments", note: "Booked consultations and treatments." }, { id: "mode1", title: "Walk-ins & appointments", note: "Walk-ins welcome alongside appointments." }, { id: "mode2", title: "Consultation first", note: "Start with a consultation, then book treatment." }], categoriesTitle: "Services & treatments", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service / treatment name", itemNamePlaceholder: "e.g. Service / treatment name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Care tags", itemOptionsLabel: "Service options", itemOptions: ["Practitioner", "Duration", "Follow-up included"], itemTagGroups: [{ label: "Care tags", options: ["Licensed practitioners", "Family friendly", "Same-day appointments"] }], serviceTitle: "Appointments & services", serviceNote: "These actions appear on your public page. Book Appointment is the main visitor action.", primaryActionLabel: "Book Appointment", secondaryActionLabel: "Walk-ins Welcome", callActionLabel: "Call Clinic", statusToggleLabel: "Live clinic status", statusLabel: "Clinic status", statusPlaceholder: "Doctors available today", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Medical Clinic & Specialist Center updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Clinic identity", checklistService: "Appointments & services enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "CLINIC", hours: "Mon–Sat · 08:00–21:00",
    brandPrimaryColor: "#164E63", brandAccentColor: "#0891B2", brandSurfaceColor: "#ECFEFF", brandTextColor: "#083344",
    categorySuggestions: ["General Practice", "Specialist Consults", "Diagnostics & Labs", "Vaccinations", "Follow-up Care"],
    tagSuggestions: ["Specialist Care", "Lab Testing", "Vaccinations", "Same-Day Appointments", "Family Medicine"],
    baristaStatus: "Doctors available today",
    ctaLabel: "View Services", orderLabel: "Book Appointment", pickupLabel: "Walk-ins Welcome", callLabel: "Call Clinic",
    statusLabel: "Clinic status", communityLabel: "Care at our clinic", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "appointmentNote", label: "appointment note", kind: "note" }, { key: "emergencyNote", label: "emergency note", kind: "note" }, { key: "insuranceNote", label: "insurance note", kind: "note" }],
  },
  "pharmacy-medical-supplies": {
    id: "pharmacy-medical-supplies", label: "Pharmacy & Medical Supplies",
    domain: "medical-care",
    builder: { identityTitle: "Clinic identity", nameLabel: "Pharmacy name", namePlaceholder: "e.g. Pharmacy & Medical Supplies", taglinePlaceholder: "A short line visitors see first", brandTitle: "Pharmacy & Medical Supplies brand identity", brandNote: "Choose a curated identity for your pharmacy & medical supplies style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Pharmacy highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Appointments", note: "Booked consultations and treatments." }, { id: "mode1", title: "Walk-ins & appointments", note: "Walk-ins welcome alongside appointments." }, { id: "mode2", title: "Consultation first", note: "Start with a consultation, then book treatment." }], categoriesTitle: "Services & treatments", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service / treatment name", itemNamePlaceholder: "e.g. Service / treatment name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Care tags", itemOptionsLabel: "Service options", itemOptions: ["Practitioner", "Duration", "Follow-up included"], itemTagGroups: [{ label: "Care tags", options: ["Licensed practitioners", "Family friendly", "Same-day appointments"] }], serviceTitle: "Appointments & services", serviceNote: "These actions appear on your public page. Order Medicines is the main visitor action.", primaryActionLabel: "Order Medicines", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Pharmacy", statusToggleLabel: "Live pharmacy status", statusLabel: "Pharmacy status", statusPlaceholder: "Serving customers now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Pharmacy & Medical Supplies updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Clinic identity", checklistService: "Appointments & services enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "PHARMACY", hours: "Daily · 07:00–22:00",
    brandPrimaryColor: "#064E3B", brandAccentColor: "#059669", brandSurfaceColor: "#ECFDF5", brandTextColor: "#022C22",
    categorySuggestions: ["Prescription Medicines", "Over-the-Counter", "Vitamins & Supplements", "Medical Supplies", "Baby & Mother Care"],
    tagSuggestions: ["Licensed Pharmacy", "Health Essentials", "Vitamins", "Medical Devices", "Fast Service"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Products", orderLabel: "Order Medicines", pickupLabel: "Pickup Available", callLabel: "Call Pharmacy",
    statusLabel: "Pharmacy status", communityLabel: "Community care", menuTitle: "Products", menuEyebrow: "OUR PRODUCTS",
    extras: [{ key: "prescriptionNote", label: "prescription note", kind: "note" }, { key: "deliveryEnabled", label: "Medicine delivery", kind: "toggleNote", description: "Deliver medicines to nearby addresses." }, { key: "deliveryNote", label: "delivery note", kind: "note" }],
  },
  "optical-eyewear-shop": {
    id: "optical-eyewear-shop", label: "Optical & Eyewear Shop",
    domain: "medical-care",
    builder: { identityTitle: "Clinic identity", nameLabel: "Optical name", namePlaceholder: "e.g. Optical & Eyewear Shop", taglinePlaceholder: "A short line visitors see first", brandTitle: "Optical & Eyewear Shop brand identity", brandNote: "Choose a curated identity for your optical & eyewear shop style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Optical highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Appointments", note: "Booked consultations and treatments." }, { id: "mode1", title: "Walk-ins & appointments", note: "Walk-ins welcome alongside appointments." }, { id: "mode2", title: "Consultation first", note: "Start with a consultation, then book treatment." }], categoriesTitle: "Services & treatments", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service / treatment name", itemNamePlaceholder: "e.g. Service / treatment name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Care tags", itemOptionsLabel: "Service options", itemOptions: ["Practitioner", "Duration", "Follow-up included"], itemTagGroups: [{ label: "Care tags", options: ["Licensed practitioners", "Family friendly", "Same-day appointments"] }], serviceTitle: "Appointments & services", serviceNote: "These actions appear on your public page. Book Eye Exam is the main visitor action.", primaryActionLabel: "Book Eye Exam", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Shop", statusToggleLabel: "Live shop status", statusLabel: "Shop status", statusPlaceholder: "Eye exams today", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Optical & Eyewear Shop updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Clinic identity", checklistService: "Appointments & services enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "OPTICAL", hours: "Mon–Sat · 08:30–19:30",
    brandPrimaryColor: "#1E3A8A", brandAccentColor: "#2563EB", brandSurfaceColor: "#EFF6FF", brandTextColor: "#172554",
    categorySuggestions: ["Eyeglasses & Frames", "Sunglasses", "Contact Lenses", "Eye Exams", "Repairs & Accessories"],
    tagSuggestions: ["Designer Frames", "Eye Exams", "Contact Lenses", "Same-Day Fitting", "UV Protection"],
    baristaStatus: "Eye exams today",
    ctaLabel: "View Eyewear", orderLabel: "Book Eye Exam", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Eyewear", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "eyeExamNote", label: "eye Exam note", kind: "note" }, { key: "appointmentNote", label: "appointment note", kind: "note" }, { key: "repairNote", label: "repair note", kind: "note" }],
  },
  "boutique-clothing-store": {
    id: "boutique-clothing-store", label: "Boutique & Clothing Store",
    domain: "retail",
    builder: { identityTitle: "Shop identity", nameLabel: "Boutique name", namePlaceholder: "e.g. Boutique & Clothing Store", taglinePlaceholder: "A short line visitors see first", brandTitle: "Boutique & Clothing Store brand identity", brandNote: "Choose a curated identity for your boutique & clothing store style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Boutique highlights", heroPlaceholder: "Wide photo of your space or signature product", serviceModeTitle: "How visitors shop with you", serviceModes: [{ id: "mode0", title: "In-store shopping", note: "Browse in store and pay at the counter." }, { id: "mode1", title: "Reserve & pickup", note: "Reserve an item and collect it in store." }, { id: "mode2", title: "Order ahead", note: "Order ahead and we prepare it for pickup." }], categoriesTitle: "Product categories", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PRODUCT", itemNameLabel: "Product name", itemNamePlaceholder: "e.g. Product name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Shopping tags", itemOptionsLabel: "Product options", itemOptions: ["Size / variant", "Colour", "Warranty"], itemTagGroups: [{ label: "Shopping tags", options: ["Genuine products", "Warranty included", "Gift wrapping"] }], serviceTitle: "Shopping & pickup", serviceNote: "These actions appear on your public page. Order / Reserve is the main visitor action.", primaryActionLabel: "Order / Reserve", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Shop", statusToggleLabel: "Live shop status", statusLabel: "Shop status", statusPlaceholder: "Serving customers now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Boutique & Clothing Store updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Shop identity", checklistService: "Shopping & pickup enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "BOUTIQUE", hours: "Daily · 09:00–21:00",
    brandPrimaryColor: "#701A75", brandAccentColor: "#C026D3", brandSurfaceColor: "#FDF4FF", brandTextColor: "#4A044E",
    categorySuggestions: ["New Arrivals", "Dresses & Occasion Wear", "Tops & Bottoms", "Outerwear", "Sale & Clearance"],
    tagSuggestions: ["New Season", "Curated Styles", "Occasion Wear", "Personal Styling", "Limited Pieces"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "newArrivalNote", label: "new Arrival note", kind: "note" }, { key: "stylingNote", label: "styling note", kind: "note" }, { key: "tailoringNote", label: "tailoring note", kind: "note" }],
  },
  "footwear-accessories": {
    id: "footwear-accessories", label: "Footwear & Accessories Shop",
    domain: "retail",
    builder: { identityTitle: "Shop identity", nameLabel: "Footwear name", namePlaceholder: "e.g. Footwear & Accessories Shop", taglinePlaceholder: "A short line visitors see first", brandTitle: "Footwear & Accessories Shop brand identity", brandNote: "Choose a curated identity for your footwear & accessories shop style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Footwear highlights", heroPlaceholder: "Wide photo of your space or signature product", serviceModeTitle: "How visitors shop with you", serviceModes: [{ id: "mode0", title: "In-store shopping", note: "Browse in store and pay at the counter." }, { id: "mode1", title: "Reserve & pickup", note: "Reserve an item and collect it in store." }, { id: "mode2", title: "Order ahead", note: "Order ahead and we prepare it for pickup." }], categoriesTitle: "Product categories", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PRODUCT", itemNameLabel: "Product name", itemNamePlaceholder: "e.g. Product name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Shopping tags", itemOptionsLabel: "Product options", itemOptions: ["Size / variant", "Colour", "Warranty"], itemTagGroups: [{ label: "Shopping tags", options: ["Genuine products", "Warranty included", "Gift wrapping"] }], serviceTitle: "Shopping & pickup", serviceNote: "These actions appear on your public page. Order / Reserve is the main visitor action.", primaryActionLabel: "Order / Reserve", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Shop", statusToggleLabel: "Live shop status", statusLabel: "Shop status", statusPlaceholder: "Serving customers now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Footwear & Accessories Shop updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Shop identity", checklistService: "Shopping & pickup enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "FOOTWEAR", hours: "Daily · 09:00–21:00",
    brandPrimaryColor: "#78350F", brandAccentColor: "#D97706", brandSurfaceColor: "#FFFBEB", brandTextColor: "#451A03",
    categorySuggestions: ["Shoes & Sneakers", "Sandals & Slides", "Bags & Wallets", "Belts & Accessories", "Kids Footwear"],
    tagSuggestions: ["Comfort Fit", "Latest Styles", "Leather Goods", "Everyday Accessories", "Family Sizes"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "sizeNote", label: "size note", kind: "note" }, { key: "repairNote", label: "repair note", kind: "note" }, { key: "deliveryNote", label: "delivery note", kind: "note" }],
  },
  "electronics-mobile-shop": {
    id: "electronics-mobile-shop", label: "Electronics, Mobile & Accessories",
    domain: "retail",
    builder: { identityTitle: "Shop identity", nameLabel: "Electronics name", namePlaceholder: "e.g. Electronics, Mobile & Accessories", taglinePlaceholder: "A short line visitors see first", brandTitle: "Electronics, Mobile & Accessories brand identity", brandNote: "Choose a curated identity for your electronics, mobile & accessories style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Electronics, Mobile highlights", heroPlaceholder: "Wide photo of your space or signature product", serviceModeTitle: "How visitors shop with you", serviceModes: [{ id: "mode0", title: "In-store shopping", note: "Browse in store and pay at the counter." }, { id: "mode1", title: "Reserve & pickup", note: "Reserve an item and collect it in store." }, { id: "mode2", title: "Order ahead", note: "Order ahead and we prepare it for pickup." }], categoriesTitle: "Product categories", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PRODUCT", itemNameLabel: "Product name", itemNamePlaceholder: "e.g. Product name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Shopping tags", itemOptionsLabel: "Product options", itemOptions: ["Size / variant", "Colour", "Warranty"], itemTagGroups: [{ label: "Shopping tags", options: ["Genuine products", "Warranty included", "Gift wrapping"] }], serviceTitle: "Shopping & pickup", serviceNote: "These actions appear on your public page. Order / Reserve is the main visitor action.", primaryActionLabel: "Order / Reserve", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Shop", statusToggleLabel: "Live shop status", statusLabel: "Shop status", statusPlaceholder: "Serving customers now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Electronics, Mobile & Accessories updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Shop identity", checklistService: "Shopping & pickup enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "ELECTRONICS", hours: "Daily · 08:00–21:00",
    brandPrimaryColor: "#1E293B", brandAccentColor: "#0EA5E9", brandSurfaceColor: "#F8FAFC", brandTextColor: "#0F172A",
    categorySuggestions: ["Smartphones & Tablets", "Audio & Wearables", "Accessories & Chargers", "Laptops & Computers", "Home Electronics"],
    tagSuggestions: ["Latest Phones", "Genuine Accessories", "Warranty Included", "Trade-in Available", "Expert Advice"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "warrantyNote", label: "warranty note", kind: "note" }, { key: "tradeInNote", label: "trade In note", kind: "note" }, { key: "repairNote", label: "repair note", kind: "note" }],
  },
  "supermarket-grocery": {
    id: "supermarket-grocery", label: "Supermarket, Grocery & Mini-Mart",
    domain: "retail",
    builder: { identityTitle: "Shop identity", nameLabel: "Supermarket name", namePlaceholder: "e.g. Supermarket, Grocery & Mini-Mart", taglinePlaceholder: "A short line visitors see first", brandTitle: "Supermarket, Grocery & Mini-Mart brand identity", brandNote: "Choose a curated identity for your supermarket, grocery & mini-mart style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Supermarket, Grocery highlights", heroPlaceholder: "Wide photo of your space or signature product", serviceModeTitle: "How visitors shop with you", serviceModes: [{ id: "mode0", title: "In-store shopping", note: "Browse in store and pay at the counter." }, { id: "mode1", title: "Reserve & pickup", note: "Reserve an item and collect it in store." }, { id: "mode2", title: "Order ahead", note: "Order ahead and we prepare it for pickup." }], categoriesTitle: "Product categories", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PRODUCT", itemNameLabel: "Product name", itemNamePlaceholder: "e.g. Product name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Shopping tags", itemOptionsLabel: "Product options", itemOptions: ["Size / variant", "Colour", "Warranty"], itemTagGroups: [{ label: "Shopping tags", options: ["Genuine products", "Warranty included", "Gift wrapping"] }], serviceTitle: "Shopping & pickup", serviceNote: "These actions appear on your public page. Order / Reserve is the main visitor action.", primaryActionLabel: "Order / Reserve", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Shop", statusToggleLabel: "Live shop status", statusLabel: "Shop status", statusPlaceholder: "Serving customers now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Supermarket, Grocery & Mini-Mart updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Shop identity", checklistService: "Shopping & pickup enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "GROCERY", hours: "Daily · 07:00–22:00",
    brandPrimaryColor: "#365314", brandAccentColor: "#65A30D", brandSurfaceColor: "#F7FEE7", brandTextColor: "#1A2E05",
    categorySuggestions: ["Fresh Produce", "Pantry & Staples", "Dairy & Bakery", "Household Essentials", "Beverages & Snacks"],
    tagSuggestions: ["Fresh Daily", "Best Prices", "Family Essentials", "Local Produce", "Weekly Deals"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "deliveryEnabled", label: "Grocery delivery", kind: "toggleNote", description: "Deliver groceries to nearby homes." }, { key: "dealsNote", label: "deals note", kind: "note" }, { key: "bulkNote", label: "bulk note", kind: "note" }],
  },
  "cosmetics-perfume-skincare": {
    id: "cosmetics-perfume-skincare", label: "Cosmetics, Perfume & Skincare Shop",
    domain: "retail",
    builder: { identityTitle: "Shop identity", nameLabel: "Cosmetics name", namePlaceholder: "e.g. Cosmetics, Perfume & Skincare Shop", taglinePlaceholder: "A short line visitors see first", brandTitle: "Cosmetics, Perfume & Skincare Shop brand identity", brandNote: "Choose a curated identity for your cosmetics, perfume & skincare shop style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Cosmetics, Perfume highlights", heroPlaceholder: "Wide photo of your space or signature product", serviceModeTitle: "How visitors shop with you", serviceModes: [{ id: "mode0", title: "In-store shopping", note: "Browse in store and pay at the counter." }, { id: "mode1", title: "Reserve & pickup", note: "Reserve an item and collect it in store." }, { id: "mode2", title: "Order ahead", note: "Order ahead and we prepare it for pickup." }], categoriesTitle: "Product categories", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PRODUCT", itemNameLabel: "Product name", itemNamePlaceholder: "e.g. Product name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Shopping tags", itemOptionsLabel: "Product options", itemOptions: ["Size / variant", "Colour", "Warranty"], itemTagGroups: [{ label: "Shopping tags", options: ["Genuine products", "Warranty included", "Gift wrapping"] }], serviceTitle: "Shopping & pickup", serviceNote: "These actions appear on your public page. Order / Reserve is the main visitor action.", primaryActionLabel: "Order / Reserve", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Shop", statusToggleLabel: "Live shop status", statusLabel: "Shop status", statusPlaceholder: "Serving customers now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Cosmetics, Perfume & Skincare Shop updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Shop identity", checklistService: "Shopping & pickup enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "COSMETICS", hours: "Daily · 09:00–21:00",
    brandPrimaryColor: "#831843", brandAccentColor: "#DB2777", brandSurfaceColor: "#FDF2F8", brandTextColor: "#500724",
    categorySuggestions: ["Skincare", "Makeup", "Perfumes & Fragrance", "Hair Care", "Gift Sets"],
    tagSuggestions: ["Skin Care Experts", "Signature Scents", "Makeup Essentials", "Gift Sets", "Beauty Advice"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "skinConsultNote", label: "skin Consult note", kind: "note" }, { key: "giftWrapNote", label: "gift Wrap note", kind: "note" }, { key: "sampleNote", label: "sample note", kind: "note" }],
  },
  "furniture-home-decor": {
    id: "furniture-home-decor", label: "Furniture & Home Decor Store",
    domain: "retail",
    builder: { identityTitle: "Shop identity", nameLabel: "Furniture name", namePlaceholder: "e.g. Furniture & Home Decor Store", taglinePlaceholder: "A short line visitors see first", brandTitle: "Furniture & Home Decor Store brand identity", brandNote: "Choose a curated identity for your furniture & home decor store style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Furniture highlights", heroPlaceholder: "Wide photo of your space or signature product", serviceModeTitle: "How visitors shop with you", serviceModes: [{ id: "mode0", title: "In-store shopping", note: "Browse in store and pay at the counter." }, { id: "mode1", title: "Reserve & pickup", note: "Reserve an item and collect it in store." }, { id: "mode2", title: "Order ahead", note: "Order ahead and we prepare it for pickup." }], categoriesTitle: "Product categories", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PRODUCT", itemNameLabel: "Product name", itemNamePlaceholder: "e.g. Product name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Shopping tags", itemOptionsLabel: "Product options", itemOptions: ["Size / variant", "Colour", "Warranty"], itemTagGroups: [{ label: "Shopping tags", options: ["Genuine products", "Warranty included", "Gift wrapping"] }], serviceTitle: "Shopping & pickup", serviceNote: "These actions appear on your public page. Order / Reserve is the main visitor action.", primaryActionLabel: "Order / Reserve", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Shop", statusToggleLabel: "Live shop status", statusLabel: "Shop status", statusPlaceholder: "Serving customers now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Furniture & Home Decor Store updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Shop identity", checklistService: "Shopping & pickup enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "FURNITURE", hours: "Daily · 09:00–20:00",
    brandPrimaryColor: "#451A03", brandAccentColor: "#B45309", brandSurfaceColor: "#FFFBEB", brandTextColor: "#291004",
    categorySuggestions: ["Living Room", "Bedroom", "Dining & Kitchen", "Decor & Lighting", "Office Furniture"],
    tagSuggestions: ["Home Makeovers", "Custom Furniture", "Decor Ideas", "Delivery Available", "Quality Craft"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "deliveryEnabled", label: "Furniture delivery", kind: "toggleNote", description: "Deliver and assemble furniture at home." }, { key: "customOrderNote", label: "custom Order note", kind: "note" }, { key: "showroomNote", label: "showroom note", kind: "note" }],
  },
  "hardware-construction": {
    id: "hardware-construction", label: "Hardware & Construction Materials",
    domain: "retail",
    builder: { identityTitle: "Shop identity", nameLabel: "Hardware name", namePlaceholder: "e.g. Hardware & Construction Materials", taglinePlaceholder: "A short line visitors see first", brandTitle: "Hardware & Construction Materials brand identity", brandNote: "Choose a curated identity for your hardware & construction materials style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Hardware highlights", heroPlaceholder: "Wide photo of your space or signature product", serviceModeTitle: "How visitors shop with you", serviceModes: [{ id: "mode0", title: "In-store shopping", note: "Browse in store and pay at the counter." }, { id: "mode1", title: "Reserve & pickup", note: "Reserve an item and collect it in store." }, { id: "mode2", title: "Order ahead", note: "Order ahead and we prepare it for pickup." }], categoriesTitle: "Product categories", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PRODUCT", itemNameLabel: "Product name", itemNamePlaceholder: "e.g. Product name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Shopping tags", itemOptionsLabel: "Product options", itemOptions: ["Size / variant", "Colour", "Warranty"], itemTagGroups: [{ label: "Shopping tags", options: ["Genuine products", "Warranty included", "Gift wrapping"] }], serviceTitle: "Shopping & pickup", serviceNote: "These actions appear on your public page. Order / Reserve is the main visitor action.", primaryActionLabel: "Order / Reserve", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Shop", statusToggleLabel: "Live shop status", statusLabel: "Shop status", statusPlaceholder: "Serving customers now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Hardware & Construction Materials updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Shop identity", checklistService: "Shopping & pickup enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "HARDWARE", hours: "Mon–Sat · 07:30–19:00",
    brandPrimaryColor: "#7C2D12", brandAccentColor: "#EA580C", brandSurfaceColor: "#FFF7ED", brandTextColor: "#431407",
    categorySuggestions: ["Tools & Equipment", "Building Materials", "Paint & Finishes", "Plumbing & Electrical", "Safety Gear"],
    tagSuggestions: ["Pro Tools", "Building Supplies", "Bulk Pricing", "Expert Advice", "Same-Day Pickup"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "bulkPricingNote", label: "bulk Pricing note", kind: "note" }, { key: "deliveryNote", label: "delivery note", kind: "note" }, { key: "expertAdviceNote", label: "expert Advice note", kind: "note" }],
  },
  "bookstore-stationery-gifts": {
    id: "bookstore-stationery-gifts", label: "Bookstore, Stationery & Gifts",
    domain: "retail",
    builder: { identityTitle: "Shop identity", nameLabel: "Bookstore name", namePlaceholder: "e.g. Bookstore, Stationery & Gifts", taglinePlaceholder: "A short line visitors see first", brandTitle: "Bookstore, Stationery & Gifts brand identity", brandNote: "Choose a curated identity for your bookstore, stationery & gifts style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Bookstore, Stationery highlights", heroPlaceholder: "Wide photo of your space or signature product", serviceModeTitle: "How visitors shop with you", serviceModes: [{ id: "mode0", title: "In-store shopping", note: "Browse in store and pay at the counter." }, { id: "mode1", title: "Reserve & pickup", note: "Reserve an item and collect it in store." }, { id: "mode2", title: "Order ahead", note: "Order ahead and we prepare it for pickup." }], categoriesTitle: "Product categories", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PRODUCT", itemNameLabel: "Product name", itemNamePlaceholder: "e.g. Product name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Shopping tags", itemOptionsLabel: "Product options", itemOptions: ["Size / variant", "Colour", "Warranty"], itemTagGroups: [{ label: "Shopping tags", options: ["Genuine products", "Warranty included", "Gift wrapping"] }], serviceTitle: "Shopping & pickup", serviceNote: "These actions appear on your public page. Order / Reserve is the main visitor action.", primaryActionLabel: "Order / Reserve", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Shop", statusToggleLabel: "Live shop status", statusLabel: "Shop status", statusPlaceholder: "Serving customers now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Bookstore, Stationery & Gifts updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Shop identity", checklistService: "Shopping & pickup enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "BOOKS", hours: "Daily · 08:00–21:00",
    brandPrimaryColor: "#713F12", brandAccentColor: "#CA8A04", brandSurfaceColor: "#FEFCE8", brandTextColor: "#422006",
    categorySuggestions: ["Books & Fiction", "Children & Education", "Stationery", "Gifts & Cards", "School Supplies"],
    tagSuggestions: ["Book Lovers", "School Essentials", "Gift Ideas", "Reading Corner", "New Titles"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "giftWrapNote", label: "gift Wrap note", kind: "note" }, { key: "orderNote", label: "order note", kind: "note" }, { key: "readingClubNote", label: "reading Club note", kind: "note" }],
  },
  "jewelry-watch-shop": {
    id: "jewelry-watch-shop", label: "Jewelry & Watch Shop",
    domain: "retail",
    builder: { identityTitle: "Shop identity", nameLabel: "Jewelry name", namePlaceholder: "e.g. Jewelry & Watch Shop", taglinePlaceholder: "A short line visitors see first", brandTitle: "Jewelry & Watch Shop brand identity", brandNote: "Choose a curated identity for your jewelry & watch shop style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Jewelry highlights", heroPlaceholder: "Wide photo of your space or signature product", serviceModeTitle: "How visitors shop with you", serviceModes: [{ id: "mode0", title: "In-store shopping", note: "Browse in store and pay at the counter." }, { id: "mode1", title: "Reserve & pickup", note: "Reserve an item and collect it in store." }, { id: "mode2", title: "Order ahead", note: "Order ahead and we prepare it for pickup." }], categoriesTitle: "Product categories", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PRODUCT", itemNameLabel: "Product name", itemNamePlaceholder: "e.g. Product name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Shopping tags", itemOptionsLabel: "Product options", itemOptions: ["Size / variant", "Colour", "Warranty"], itemTagGroups: [{ label: "Shopping tags", options: ["Genuine products", "Warranty included", "Gift wrapping"] }], serviceTitle: "Shopping & pickup", serviceNote: "These actions appear on your public page. Order / Reserve is the main visitor action.", primaryActionLabel: "Order / Reserve", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Shop", statusToggleLabel: "Live shop status", statusLabel: "Shop status", statusPlaceholder: "Serving customers now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Jewelry & Watch Shop updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Shop identity", checklistService: "Shopping & pickup enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "JEWELRY", hours: "Mon–Sat · 09:00–20:00",
    brandPrimaryColor: "#713F12", brandAccentColor: "#D97706", brandSurfaceColor: "#FFFBEB", brandTextColor: "#422006",
    categorySuggestions: ["Gold & Silver Jewelry", "Watches", "Bridal Collections", "Repairs & Resizing", "Gift Pieces"],
    tagSuggestions: ["Fine Gold", "Luxury Watches", "Bridal Sets", "Expert Repairs", "Certified Pieces"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "repairNote", label: "repair note", kind: "note" }, { key: "customOrderNote", label: "custom Order note", kind: "note" }, { key: "appraisalNote", label: "appraisal note", kind: "note" }],
  },
  "hotel-resort": {
    id: "hotel-resort", label: "Hotel & Resort",
    domain: "hospitality",
    builder: { identityTitle: "Stay identity", nameLabel: "Hotel name", namePlaceholder: "e.g. Hotel & Resort", taglinePlaceholder: "A short line visitors see first", brandTitle: "Hotel & Resort brand identity", brandNote: "Choose a curated identity for your hotel & resort style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Hotel highlights", heroPlaceholder: "Wide photo of your space or signature room / experience", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Direct booking", note: "Book directly with us for the best rate." }, { id: "mode1", title: "Enquire first", note: "Send an enquiry and we confirm availability." }, { id: "mode2", title: "Packages", note: "Bundled stays, tours and experiences." }], categoriesTitle: "Rooms, tours & vehicles", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "ROOM / EXPERIENCE", itemNameLabel: "Room, tour or vehicle name", itemNamePlaceholder: "e.g. Room, tour or vehicle name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Guest tags", itemOptionsLabel: "Room / Experience options", itemOptions: ["Guests", "Duration / nights", "Room type"], itemTagGroups: [{ label: "Guest tags", options: ["Best direct rate", "Breakfast included", "Airport pickup"] }], serviceTitle: "Bookings & services", serviceNote: "These actions appear on your public page. Book Your Stay is the main visitor action.", primaryActionLabel: "Book Your Stay", secondaryActionLabel: "Concierge Desk", callActionLabel: "Call Hotel", statusToggleLabel: "Live hotel status", statusLabel: "Hotel status", statusPlaceholder: "Welcoming guests now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Hotel & Resort updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Stay identity", checklistService: "Bookings & services enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: true, showTableControls: false, showDietaryTags: false }, badgeTemplate: "HOTEL", hours: "Reception · 24 hours",
    brandPrimaryColor: "#0F2A43", brandAccentColor: "#C9A227", brandSurfaceColor: "#F8F6F1", brandTextColor: "#0F172A",
    categorySuggestions: ["Rooms & Suites", "Dining & Bar", "Spa & Wellness", "Events & Weddings", "Tours & Transfers"],
    tagSuggestions: ["Ocean Views", "Fine Dining", "Spa & Pool", "Weddings & Events", "24/7 Concierge"],
    baristaStatus: "Welcoming guests now",
    ctaLabel: "View Rooms", orderLabel: "Book Your Stay", pickupLabel: "Concierge Desk", callLabel: "Call Hotel",
    statusLabel: "Hotel status", communityLabel: "Life at the resort", menuTitle: "Rooms & Experiences", menuEyebrow: "STAY WITH US",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "amenitiesNote", label: "amenities note", kind: "note" }, { key: "airportTransferEnabled", label: "Airport transfer", kind: "toggleNote", description: "Offer airport pickup and drop-off." }, { key: "transferNote", label: "transfer note", kind: "note" }],
  },
  "guesthouse-bnb": {
    id: "guesthouse-bnb", label: "Guesthouse & Bed & Breakfast",
    domain: "hospitality",
    builder: { identityTitle: "Stay identity", nameLabel: "Guesthouse name", namePlaceholder: "e.g. Guesthouse & Bed & Breakfast", taglinePlaceholder: "A short line visitors see first", brandTitle: "Guesthouse & Bed & Breakfast brand identity", brandNote: "Choose a curated identity for your guesthouse & bed & breakfast style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Guesthouse highlights", heroPlaceholder: "Wide photo of your space or signature room / experience", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Direct booking", note: "Book directly with us for the best rate." }, { id: "mode1", title: "Enquire first", note: "Send an enquiry and we confirm availability." }, { id: "mode2", title: "Packages", note: "Bundled stays, tours and experiences." }], categoriesTitle: "Rooms, tours & vehicles", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "ROOM / EXPERIENCE", itemNameLabel: "Room, tour or vehicle name", itemNamePlaceholder: "e.g. Room, tour or vehicle name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Guest tags", itemOptionsLabel: "Room / Experience options", itemOptions: ["Guests", "Duration / nights", "Room type"], itemTagGroups: [{ label: "Guest tags", options: ["Best direct rate", "Breakfast included", "Airport pickup"] }], serviceTitle: "Bookings & services", serviceNote: "These actions appear on your public page. Book Your Stay is the main visitor action.", primaryActionLabel: "Book Your Stay", secondaryActionLabel: "Breakfast Included", callActionLabel: "Call Guesthouse", statusToggleLabel: "Live guesthouse status", statusLabel: "Guesthouse status", statusPlaceholder: "Welcoming guests now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Guesthouse & Bed & Breakfast updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Stay identity", checklistService: "Bookings & services enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: true, showTableControls: false, showDietaryTags: false }, badgeTemplate: "GUESTHOUSE", hours: "Check-in · 12:00–22:00",
    brandPrimaryColor: "#365314", brandAccentColor: "#65A30D", brandSurfaceColor: "#F7FEE7", brandTextColor: "#1A2E05",
    categorySuggestions: ["Rooms & Breakfast", "Family Suites", "Garden & Terrace", "Local Tours", "Long Stays"],
    tagSuggestions: ["Home Comforts", "Fresh Breakfast", "Garden Stay", "Local Guidance", "Peaceful Nights"],
    baristaStatus: "Welcoming guests now",
    ctaLabel: "View Rooms", orderLabel: "Book Your Stay", pickupLabel: "Breakfast Included", callLabel: "Call Guesthouse",
    statusLabel: "Guesthouse status", communityLabel: "Life at the guesthouse", menuTitle: "Rooms", menuEyebrow: "STAY WITH US",
    extras: [{ key: "breakfastNote", label: "breakfast note", kind: "note" }, { key: "checkInNote", label: "check In note", kind: "note" }, { key: "tourNote", label: "tour note", kind: "note" }],
  },
  "tour-travel-agency": {
    id: "tour-travel-agency", label: "Tour Operator & Travel Agency",
    domain: "hospitality",
    builder: { identityTitle: "Stay identity", nameLabel: "Tour Operator name", namePlaceholder: "e.g. Tour Operator & Travel Agency", taglinePlaceholder: "A short line visitors see first", brandTitle: "Tour Operator & Travel Agency brand identity", brandNote: "Choose a curated identity for your tour operator & travel agency style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Tour Operator highlights", heroPlaceholder: "Wide photo of your space or signature room / experience", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Direct booking", note: "Book directly with us for the best rate." }, { id: "mode1", title: "Enquire first", note: "Send an enquiry and we confirm availability." }, { id: "mode2", title: "Packages", note: "Bundled stays, tours and experiences." }], categoriesTitle: "Rooms, tours & vehicles", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "ROOM / EXPERIENCE", itemNameLabel: "Room, tour or vehicle name", itemNamePlaceholder: "e.g. Room, tour or vehicle name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Guest tags", itemOptionsLabel: "Room / Experience options", itemOptions: ["Guests", "Duration / nights", "Room type"], itemTagGroups: [{ label: "Guest tags", options: ["Best direct rate", "Breakfast included", "Airport pickup"] }], serviceTitle: "Bookings & services", serviceNote: "These actions appear on your public page. Book a Trip is the main visitor action.", primaryActionLabel: "Book a Trip", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Agency", statusToggleLabel: "Live travel desk status", statusLabel: "Travel desk status", statusPlaceholder: "Trips departing soon", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Tour Operator & Travel Agency updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Stay identity", checklistService: "Bookings & services enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "TRAVEL", hours: "Mon–Sat · 08:30–18:30",
    brandPrimaryColor: "#083344", brandAccentColor: "#06B6D4", brandSurfaceColor: "#ECFEFF", brandTextColor: "#164E63",
    categorySuggestions: ["Tours & Excursions", "Holiday Packages", "Flights & Hotels", "Group & Corporate Travel", "Visa & Advisory"],
    tagSuggestions: ["Expert Guides", "Custom Itineraries", "Best Routes", "Group Travel", "Travel Advisory"],
    baristaStatus: "Trips departing soon",
    ctaLabel: "View Tours", orderLabel: "Book a Trip", pickupLabel: "Pickup Available", callLabel: "Call Agency",
    statusLabel: "Travel desk status", communityLabel: "Stories from travellers", menuTitle: "Tours & Packages", menuEyebrow: "OUR TRIPS",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "itineraryNote", label: "itinerary note", kind: "note" }, { key: "groupNote", label: "group note", kind: "note" }],
  },
  "car-rental-shuttle": {
    id: "car-rental-shuttle", label: "Car Rental & Shuttle Service",
    domain: "hospitality",
    builder: { identityTitle: "Stay identity", nameLabel: "Car Rental name", namePlaceholder: "e.g. Car Rental & Shuttle Service", taglinePlaceholder: "A short line visitors see first", brandTitle: "Car Rental & Shuttle Service brand identity", brandNote: "Choose a curated identity for your car rental & shuttle service style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Car Rental highlights", heroPlaceholder: "Wide photo of your space or signature room / experience", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Direct booking", note: "Book directly with us for the best rate." }, { id: "mode1", title: "Enquire first", note: "Send an enquiry and we confirm availability." }, { id: "mode2", title: "Packages", note: "Bundled stays, tours and experiences." }], categoriesTitle: "Rooms, tours & vehicles", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "ROOM / EXPERIENCE", itemNameLabel: "Room, tour or vehicle name", itemNamePlaceholder: "e.g. Room, tour or vehicle name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Guest tags", itemOptionsLabel: "Room / Experience options", itemOptions: ["Guests", "Duration / nights", "Room type"], itemTagGroups: [{ label: "Guest tags", options: ["Best direct rate", "Breakfast included", "Airport pickup"] }], serviceTitle: "Bookings & services", serviceNote: "These actions appear on your public page. Book a Vehicle is the main visitor action.", primaryActionLabel: "Book a Vehicle", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Rentals", statusToggleLabel: "Live rental desk status", statusLabel: "Rental desk status", statusPlaceholder: "Vehicles ready now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Car Rental & Shuttle Service updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Stay identity", checklistService: "Bookings & services enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "CAR RENTAL", hours: "Daily · 06:00–22:00",
    brandPrimaryColor: "#0F172A", brandAccentColor: "#F59E0B", brandSurfaceColor: "#F8FAFC", brandTextColor: "#020617",
    categorySuggestions: ["Cars for Hire", "SUVs & 4x4", "Airport Transfers", "Shuttle Routes", "Monthly Rentals"],
    tagSuggestions: ["Clean Cars", "Airport Pickup", "Flexible Rental", "Shuttle Service", "Best Rates"],
    baristaStatus: "Vehicles ready now",
    ctaLabel: "View Vehicles", orderLabel: "Book a Vehicle", pickupLabel: "Pickup Available", callLabel: "Call Rentals",
    statusLabel: "Rental desk status", communityLabel: "On the road with us", menuTitle: "Vehicles & Routes", menuEyebrow: "OUR FLEET",
    extras: [{ key: "pickupNote", label: "pickup note", kind: "note" }, { key: "driverNote", label: "driver note", kind: "note" }, { key: "monthlyNote", label: "monthly note", kind: "note" }],
  },
  "auto-service-garage": {
    id: "auto-service-garage", label: "Auto Service, Garage & Spare Parts",
    domain: "auto-home-services",
    builder: { identityTitle: "Service identity", nameLabel: "Auto Service name", namePlaceholder: "e.g. Auto Service, Garage & Spare Parts", taglinePlaceholder: "A short line visitors see first", brandTitle: "Auto Service, Garage & Spare Parts brand identity", brandNote: "Choose a curated identity for your auto service, garage & spare parts style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Auto Service, Garage highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Book a visit", note: "Book a service appointment or home visit." }, { id: "mode1", title: "Drop-off", note: "Drop off your vehicle, device or items with us." }, { id: "mode2", title: "On-site service", note: "We come to you where the service allows." }], categoriesTitle: "Services", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service name", itemNamePlaceholder: "e.g. Service name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Service tags", itemOptionsLabel: "Service options", itemOptions: ["Vehicle / device", "Service tier", "Warranty"], itemTagGroups: [{ label: "Service tags", options: ["Certified technicians", "Warranty on work", "Free inspection"] }], serviceTitle: "Bookings & service visits", serviceNote: "These actions appear on your public page. Book Service is the main visitor action.", primaryActionLabel: "Book Service", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Service Desk", statusToggleLabel: "Live service status", statusLabel: "Service status", statusPlaceholder: "Taking bookings now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Auto Service, Garage & Spare Parts updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Service identity", checklistService: "Bookings & service visits enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "AUTO SERVICE", hours: "Mon–Sat · 08:00–18:00",
    brandPrimaryColor: "#111827", brandAccentColor: "#DC2626", brandSurfaceColor: "#F8F7F4", brandTextColor: "#111827",
    categorySuggestions: ["Engine & Diagnostics", "Brakes & Suspension", "Oil & Maintenance", "Spare Parts", "Body & Paint"],
    tagSuggestions: ["Certified Mechanics", "Fast Diagnostics", "Genuine Parts", "All Vehicle Types", "Warranty Service"],
    baristaStatus: "Taking bookings now",
    ctaLabel: "View Services", orderLabel: "Book Service", pickupLabel: "Pickup Available", callLabel: "Call Service Desk",
    statusLabel: "Service status", communityLabel: "Workshop life", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "partsNote", label: "parts note", kind: "note" }, { key: "estimateNote", label: "estimate note", kind: "note" }],
  },
  "car-wash-detailing": {
    id: "car-wash-detailing", label: "Car Wash & Detailing",
    domain: "auto-home-services",
    builder: { identityTitle: "Service identity", nameLabel: "Car Wash name", namePlaceholder: "e.g. Car Wash & Detailing", taglinePlaceholder: "A short line visitors see first", brandTitle: "Car Wash & Detailing brand identity", brandNote: "Choose a curated identity for your car wash & detailing style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Car Wash highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Book a visit", note: "Book a service appointment or home visit." }, { id: "mode1", title: "Drop-off", note: "Drop off your vehicle, device or items with us." }, { id: "mode2", title: "On-site service", note: "We come to you where the service allows." }], categoriesTitle: "Services", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service name", itemNamePlaceholder: "e.g. Service name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Service tags", itemOptionsLabel: "Service options", itemOptions: ["Vehicle / device", "Service tier", "Warranty"], itemTagGroups: [{ label: "Service tags", options: ["Certified technicians", "Warranty on work", "Free inspection"] }], serviceTitle: "Bookings & service visits", serviceNote: "These actions appear on your public page. Book Service is the main visitor action.", primaryActionLabel: "Book Service", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Service Desk", statusToggleLabel: "Live service status", statusLabel: "Service status", statusPlaceholder: "Bays open now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Car Wash & Detailing updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Service identity", checklistService: "Bookings & service visits enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "CAR WASH", hours: "Daily · 07:00–20:00",
    brandPrimaryColor: "#0C4A6E", brandAccentColor: "#0284C7", brandSurfaceColor: "#F0F9FF", brandTextColor: "#082F49",
    categorySuggestions: ["Exterior Wash", "Full Detailing", "Interior Cleaning", "Wax & Polish", "Monthly Packages"],
    tagSuggestions: ["Deep Clean", "Showroom Shine", "Interior Care", "Express Wash", "Member Deals"],
    baristaStatus: "Bays open now",
    ctaLabel: "View Services", orderLabel: "Book Service", pickupLabel: "Pickup Available", callLabel: "Call Service Desk",
    statusLabel: "Service status", communityLabel: "Workshop life", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "packageNote", label: "package note", kind: "note" }, { key: "bookingNote", label: "booking note", kind: "note" }, { key: "membershipNote", label: "membership note", kind: "note" }],
  },
  "phone-laptop-repair": {
    id: "phone-laptop-repair", label: "Phone & Laptop Repair Center",
    domain: "auto-home-services",
    builder: { identityTitle: "Service identity", nameLabel: "Phone name", namePlaceholder: "e.g. Phone & Laptop Repair Center", taglinePlaceholder: "A short line visitors see first", brandTitle: "Phone & Laptop Repair Center brand identity", brandNote: "Choose a curated identity for your phone & laptop repair center style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Phone highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Book a visit", note: "Book a service appointment or home visit." }, { id: "mode1", title: "Drop-off", note: "Drop off your vehicle, device or items with us." }, { id: "mode2", title: "On-site service", note: "We come to you where the service allows." }], categoriesTitle: "Services", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service name", itemNamePlaceholder: "e.g. Service name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Service tags", itemOptionsLabel: "Service options", itemOptions: ["Vehicle / device", "Service tier", "Warranty"], itemTagGroups: [{ label: "Service tags", options: ["Certified technicians", "Warranty on work", "Free inspection"] }], serviceTitle: "Bookings & service visits", serviceNote: "These actions appear on your public page. Book Service is the main visitor action.", primaryActionLabel: "Book Service", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Service Desk", statusToggleLabel: "Live service status", statusLabel: "Service status", statusPlaceholder: "Repairs in progress", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Phone & Laptop Repair Center updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Service identity", checklistService: "Bookings & service visits enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "REPAIR", hours: "Mon–Sat · 08:00–20:00",
    brandPrimaryColor: "#312E81", brandAccentColor: "#6366F1", brandSurfaceColor: "#EEF2FF", brandTextColor: "#1E1B4B",
    categorySuggestions: ["Phone Repairs", "Laptop & Computer Repairs", "Screens & Batteries", "Software & Data", "Accessories"],
    tagSuggestions: ["Fast Repairs", "Genuine Parts", "Data Safe", "Free Diagnostics", "Warranty Repairs"],
    baristaStatus: "Repairs in progress",
    ctaLabel: "View Services", orderLabel: "Book Service", pickupLabel: "Pickup Available", callLabel: "Call Service Desk",
    statusLabel: "Service status", communityLabel: "Workshop life", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "diagnosticNote", label: "diagnostic note", kind: "note" }, { key: "repairTimeNote", label: "repair Time note", kind: "note" }, { key: "dataNote", label: "data note", kind: "note" }],
  },
  "home-maintenance": {
    id: "home-maintenance", label: "Home Maintenance (Plumbing, Electrical, AC)",
    domain: "auto-home-services",
    builder: { identityTitle: "Service identity", nameLabel: "Home Maintenance (Plumbing name", namePlaceholder: "e.g. Home Maintenance (Plumbing, Electrical, AC)", taglinePlaceholder: "A short line visitors see first", brandTitle: "Home Maintenance (Plumbing, Electrical, AC) brand identity", brandNote: "Choose a curated identity for your home maintenance (plumbing, electrical, ac) style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Home Maintenance (Plumbing, Electrical, AC) highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Book a visit", note: "Book a service appointment or home visit." }, { id: "mode1", title: "Drop-off", note: "Drop off your vehicle, device or items with us." }, { id: "mode2", title: "On-site service", note: "We come to you where the service allows." }], categoriesTitle: "Services", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service name", itemNamePlaceholder: "e.g. Service name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Service tags", itemOptionsLabel: "Service options", itemOptions: ["Vehicle / device", "Service tier", "Warranty"], itemTagGroups: [{ label: "Service tags", options: ["Certified technicians", "Warranty on work", "Free inspection"] }], serviceTitle: "Bookings & service visits", serviceNote: "These actions appear on your public page. Book Service is the main visitor action.", primaryActionLabel: "Book Service", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Service Desk", statusToggleLabel: "Live service status", statusLabel: "Service status", statusPlaceholder: "Technicians available now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Home Maintenance (Plumbing, Electrical, AC) updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Service identity", checklistService: "Bookings & service visits enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "MAINTENANCE", hours: "Mon–Sat · 08:00–19:00",
    brandPrimaryColor: "#7C2D12", brandAccentColor: "#EA580C", brandSurfaceColor: "#FFF7ED", brandTextColor: "#431407",
    categorySuggestions: ["Plumbing", "Electrical", "Air Conditioning", "Appliance Repair", "Renovation Help"],
    tagSuggestions: ["Trusted Technicians", "Same-Day Visits", "Transparent Pricing", "Guaranteed Work", "Emergency Callouts"],
    baristaStatus: "Technicians available now",
    ctaLabel: "View Services", orderLabel: "Book Service", pickupLabel: "Pickup Available", callLabel: "Call Service Desk",
    statusLabel: "Service status", communityLabel: "Workshop life", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "calloutNote", label: "callout note", kind: "note" }, { key: "emergencyEnabled", label: "Emergency callouts", kind: "toggleNote", description: "Accept urgent repair callouts." }, { key: "quoteNote", label: "quote note", kind: "note" }],
  },
  "cleaning-housekeeping": {
    id: "cleaning-housekeeping", label: "Cleaning & Housekeeping Service",
    domain: "auto-home-services",
    builder: { identityTitle: "Service identity", nameLabel: "Cleaning name", namePlaceholder: "e.g. Cleaning & Housekeeping Service", taglinePlaceholder: "A short line visitors see first", brandTitle: "Cleaning & Housekeeping Service brand identity", brandNote: "Choose a curated identity for your cleaning & housekeeping service style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Cleaning highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Book a visit", note: "Book a service appointment or home visit." }, { id: "mode1", title: "Drop-off", note: "Drop off your vehicle, device or items with us." }, { id: "mode2", title: "On-site service", note: "We come to you where the service allows." }], categoriesTitle: "Services", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service name", itemNamePlaceholder: "e.g. Service name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Service tags", itemOptionsLabel: "Service options", itemOptions: ["Vehicle / device", "Service tier", "Warranty"], itemTagGroups: [{ label: "Service tags", options: ["Certified technicians", "Warranty on work", "Free inspection"] }], serviceTitle: "Bookings & service visits", serviceNote: "These actions appear on your public page. Book Cleaning is the main visitor action.", primaryActionLabel: "Book Cleaning", secondaryActionLabel: "Home Visits", callActionLabel: "Call Cleaners", statusToggleLabel: "Live booking status", statusLabel: "Booking status", statusPlaceholder: "Bookings open now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Cleaning & Housekeeping Service updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Service identity", checklistService: "Bookings & service visits enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "CLEANING", hours: "Mon–Sat · 07:00–19:00",
    brandPrimaryColor: "#134E4A", brandAccentColor: "#14B8A6", brandSurfaceColor: "#F0FDFA", brandTextColor: "#042F2E",
    categorySuggestions: ["Home Cleaning", "Office Cleaning", "Deep Cleaning", "Move-in & Move-out", "Regular Housekeeping"],
    tagSuggestions: ["Trusted Cleaners", "Eco Products", "Flexible Scheduling", "Deep Clean Experts", "Regular Plans"],
    baristaStatus: "Bookings open now",
    ctaLabel: "View Packages", orderLabel: "Book Cleaning", pickupLabel: "Home Visits", callLabel: "Call Cleaners",
    statusLabel: "Booking status", communityLabel: "Happy homes", menuTitle: "Packages", menuEyebrow: "OUR PACKAGES",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "suppliesNote", label: "supplies note", kind: "note" }, { key: "regularPlanNote", label: "regular Plan note", kind: "note" }],
  },
  "printing-design-copy": {
    id: "printing-design-copy", label: "Printing, Design & Copy Center",
    domain: "professional-services",
    builder: { identityTitle: "Business identity", nameLabel: "Printing name", namePlaceholder: "e.g. Printing, Design & Copy Center", taglinePlaceholder: "A short line visitors see first", brandTitle: "Printing, Design & Copy Center brand identity", brandNote: "Choose a curated identity for your printing, design & copy center style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Printing, Design highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Order ahead", note: "Place an order and collect or receive delivery." }, { id: "mode1", title: "Get a quote", note: "Tell us what you need and we quote it." }, { id: "mode2", title: "Consultation", note: "Start with a short consultation call." }], categoriesTitle: "Services & packages", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service name", itemNamePlaceholder: "e.g. Service name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Highlights", itemOptionsLabel: "Service options", itemOptions: ["Option", "Duration", "Tier"], itemTagGroups: [{ label: "Highlights", options: ["Quality service", "Custom options", "Customer care"] }], serviceTitle: "Orders & enquiries", serviceNote: "These actions appear on your public page. Place an Order is the main visitor action.", primaryActionLabel: "Place an Order", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Print Shop", statusToggleLabel: "Live print desk status", statusLabel: "Print desk status", statusPlaceholder: "Presses running now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Printing, Design & Copy Center updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Business identity", checklistService: "Orders & enquiries enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "PRINTING", hours: "Mon–Sat · 08:00–20:00",
    brandPrimaryColor: "#831843", brandAccentColor: "#DB2777", brandSurfaceColor: "#FDF2F8", brandTextColor: "#500724",
    categorySuggestions: ["Printing & Copying", "Graphic Design", "Branding & Logos", "Binding & Finishing", "Promotional Items"],
    tagSuggestions: ["Same-Day Printing", "Creative Design", "Bulk Orders", "Quality Finishes", "Business Cards"],
    baristaStatus: "Presses running now",
    ctaLabel: "View Services", orderLabel: "Place an Order", pickupLabel: "Pickup Available", callLabel: "Call Print Shop",
    statusLabel: "Print desk status", communityLabel: "Fresh from the press", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "turnaroundNote", label: "turnaround note", kind: "note" }, { key: "designNote", label: "design note", kind: "note" }, { key: "bulkNote", label: "bulk note", kind: "note" }],
  },
  "event-planner-decoration": {
    id: "event-planner-decoration", label: "Event Planner, Decoration & Rental",
    domain: "events-creative",
    builder: { identityTitle: "Studio identity", nameLabel: "Event Planner name", namePlaceholder: "e.g. Event Planner, Decoration & Rental", taglinePlaceholder: "A short line visitors see first", brandTitle: "Event Planner, Decoration & Rental brand identity", brandNote: "Choose a curated identity for your event planner, decoration & rental style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Event Planner, Decoration highlights", heroPlaceholder: "Wide photo of your space or signature package", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Book a date", note: "Reserve your date with a booking enquiry." }, { id: "mode1", title: "Packages", note: "Ready-made packages you can tailor with us." }, { id: "mode2", title: "Consultation first", note: "Plan it together in a consultation first." }], categoriesTitle: "Packages & sessions", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PACKAGE", itemNameLabel: "Package / session name", itemNamePlaceholder: "e.g. Package / session name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Studio tags", itemOptionsLabel: "Package options", itemOptions: ["Package tier", "Duration", "Deliverables"], itemTagGroups: [{ label: "Studio tags", options: ["Portfolio available", "Custom packages", "Booked dates"] }], serviceTitle: "Bookings & enquiries", serviceNote: "These actions appear on your public page. Plan Your Event is the main visitor action.", primaryActionLabel: "Plan Your Event", secondaryActionLabel: "Consultation", callActionLabel: "Call Planner", statusToggleLabel: "Live planning desk status", statusLabel: "Planning desk status", statusPlaceholder: "Planning your event", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Event Planner, Decoration & Rental updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Studio identity", checklistService: "Bookings & enquiries enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "EVENTS", hours: "Mon–Sat · 09:00–19:00",
    brandPrimaryColor: "#701A75", brandAccentColor: "#C026D3", brandSurfaceColor: "#FDF4FF", brandTextColor: "#4A044E",
    categorySuggestions: ["Wedding Planning", "Decoration & Styling", "Equipment Rental", "Corporate Events", "Birthday & Parties"],
    tagSuggestions: ["Full Planning", "Beautiful Decor", "Rental Packages", "Weddings & Parties", "Stress-Free Events"],
    baristaStatus: "Planning your event",
    ctaLabel: "View Packages", orderLabel: "Plan Your Event", pickupLabel: "Consultation", callLabel: "Call Planner",
    statusLabel: "Planning desk status", communityLabel: "Celebrations we craft", menuTitle: "Packages", menuEyebrow: "OUR PACKAGES",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "rentalNote", label: "rental note", kind: "note" }, { key: "consultationNote", label: "consultation note", kind: "note" }],
  },
  "photography-videography": {
    id: "photography-videography", label: "Photography & Videography Studio",
    domain: "events-creative",
    builder: { identityTitle: "Studio identity", nameLabel: "Photography name", namePlaceholder: "e.g. Photography & Videography Studio", taglinePlaceholder: "A short line visitors see first", brandTitle: "Photography & Videography Studio brand identity", brandNote: "Choose a curated identity for your photography & videography studio style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Photography highlights", heroPlaceholder: "Wide photo of your space or signature package", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Book a date", note: "Reserve your date with a booking enquiry." }, { id: "mode1", title: "Packages", note: "Ready-made packages you can tailor with us." }, { id: "mode2", title: "Consultation first", note: "Plan it together in a consultation first." }], categoriesTitle: "Packages & sessions", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "PACKAGE", itemNameLabel: "Package / session name", itemNamePlaceholder: "e.g. Package / session name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Studio tags", itemOptionsLabel: "Package options", itemOptions: ["Package tier", "Duration", "Deliverables"], itemTagGroups: [{ label: "Studio tags", options: ["Portfolio available", "Custom packages", "Booked dates"] }], serviceTitle: "Bookings & enquiries", serviceNote: "These actions appear on your public page. Book a Session is the main visitor action.", primaryActionLabel: "Book a Session", secondaryActionLabel: "Studio Sessions", callActionLabel: "Call Studio", statusToggleLabel: "Live studio status", statusLabel: "Studio status", statusPlaceholder: "Studio open for bookings", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Photography & Videography Studio updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Studio identity", checklistService: "Bookings & enquiries enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "PHOTO", hours: "By appointment",
    brandPrimaryColor: "#111827", brandAccentColor: "#F59E0B", brandSurfaceColor: "#F8F7F4", brandTextColor: "#111827",
    categorySuggestions: ["Portrait Sessions", "Weddings & Events", "Product Photography", "Video Production", "Photo Printing"],
    tagSuggestions: ["Professional Shoots", "Wedding Stories", "Product Photos", "Cinematic Video", "Studio Sessions"],
    baristaStatus: "Studio open for bookings",
    ctaLabel: "View Packages", orderLabel: "Book a Session", pickupLabel: "Studio Sessions", callLabel: "Call Studio",
    statusLabel: "Studio status", communityLabel: "Recent work", menuTitle: "Packages", menuEyebrow: "OUR PACKAGES",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "packageNote", label: "package note", kind: "note" }, { key: "deliveryNote", label: "delivery note", kind: "note" }],
  },
  "training-academy-tutoring": {
    id: "training-academy-tutoring", label: "Training Center, Academy & Tutoring",
    domain: "education",
    builder: { identityTitle: "Academy identity", nameLabel: "Training Center name", namePlaceholder: "e.g. Training Center, Academy & Tutoring", taglinePlaceholder: "A short line visitors see first", brandTitle: "Training Center, Academy & Tutoring brand identity", brandNote: "Choose a curated identity for your training center, academy & tutoring style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Training Center, Academy highlights", heroPlaceholder: "Wide photo of your space or signature course", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Enrol now", note: "Enrol for the next intake." }, { id: "mode1", title: "Trial class", note: "Book a free trial lesson first." }, { id: "mode2", title: "Private tutoring", note: "One-to-one sessions tailored to the learner." }], categoriesTitle: "Courses", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "COURSE", itemNameLabel: "Course name", itemNamePlaceholder: "e.g. Course name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Learning tags", itemOptionsLabel: "Course options", itemOptions: ["Level", "Schedule", "Age group"], itemTagGroups: [{ label: "Learning tags", options: ["All levels welcome", "Certificate", "Small classes"] }], serviceTitle: "Enrolment & trial", serviceNote: "These actions appear on your public page. Enrol Now is the main visitor action.", primaryActionLabel: "Enrol Now", secondaryActionLabel: "Book a Trial", callActionLabel: "Call Academy", statusToggleLabel: "Live admissions status", statusLabel: "Admissions status", statusPlaceholder: "Enrolment open", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Training Center, Academy & Tutoring updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Academy identity", checklistService: "Enrolment & trial enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "ACADEMY", hours: "Mon–Sat · 08:00–20:00",
    brandPrimaryColor: "#1E3A8A", brandAccentColor: "#2563EB", brandSurfaceColor: "#EFF6FF", brandTextColor: "#172554",
    categorySuggestions: ["Courses & Training", "Tutoring", "Language Classes", "Kids & Teens Programs", "Exam Preparation"],
    tagSuggestions: ["Expert Tutors", "Flexible Schedule", "Small Classes", "Certified Courses", "Progress Reports"],
    baristaStatus: "Enrolment open",
    ctaLabel: "View Courses", orderLabel: "Enrol Now", pickupLabel: "Book a Trial", callLabel: "Call Academy",
    statusLabel: "Admissions status", communityLabel: "Learning community", menuTitle: "Courses", menuEyebrow: "OUR COURSES",
    extras: [{ key: "enrollmentNote", label: "enrollment note", kind: "note" }, { key: "scheduleNote", label: "schedule note", kind: "note" }, { key: "trialNote", label: "trial note", kind: "note" }],
  },
  "laundry-dry-cleaning": {
    id: "laundry-dry-cleaning", label: "Laundry & Dry Cleaning Service",
    domain: "auto-home-services",
    builder: { identityTitle: "Service identity", nameLabel: "Laundry name", namePlaceholder: "e.g. Laundry & Dry Cleaning Service", taglinePlaceholder: "A short line visitors see first", brandTitle: "Laundry & Dry Cleaning Service brand identity", brandNote: "Choose a curated identity for your laundry & dry cleaning service style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Laundry highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Book a visit", note: "Book a service appointment or home visit." }, { id: "mode1", title: "Drop-off", note: "Drop off your vehicle, device or items with us." }, { id: "mode2", title: "On-site service", note: "We come to you where the service allows." }], categoriesTitle: "Services", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service name", itemNamePlaceholder: "e.g. Service name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Service tags", itemOptionsLabel: "Service options", itemOptions: ["Vehicle / device", "Service tier", "Warranty"], itemTagGroups: [{ label: "Service tags", options: ["Certified technicians", "Warranty on work", "Free inspection"] }], serviceTitle: "Bookings & service visits", serviceNote: "These actions appear on your public page. Drop Off Laundry is the main visitor action.", primaryActionLabel: "Drop Off Laundry", secondaryActionLabel: "Pickup & Delivery", callActionLabel: "Call Laundry", statusToggleLabel: "Live laundry desk status", statusLabel: "Laundry desk status", statusPlaceholder: "Accepting orders now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Laundry & Dry Cleaning Service updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Service identity", checklistService: "Bookings & service visits enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "LAUNDRY", hours: "Daily · 07:00–21:00",
    brandPrimaryColor: "#164E63", brandAccentColor: "#0891B2", brandSurfaceColor: "#ECFEFF", brandTextColor: "#083344",
    categorySuggestions: ["Wash & Fold", "Dry Cleaning", "Pressing & Ironing", "Express Service", "Pickup & Delivery"],
    tagSuggestions: ["Fresh & Clean", "Gentle Care", "Express Service", "Pickup Available", "Family Laundry"],
    baristaStatus: "Accepting orders now",
    ctaLabel: "View Services", orderLabel: "Drop Off Laundry", pickupLabel: "Pickup & Delivery", callLabel: "Call Laundry",
    statusLabel: "Laundry desk status", communityLabel: "Fresh & clean", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "turnaroundNote", label: "turnaround note", kind: "note" }, { key: "pickupEnabled", label: "Pickup & delivery", kind: "toggleNote", description: "Collect and deliver laundry nearby." }, { key: "pricingNote", label: "pricing note", kind: "note" }],
  },
  "pet-care-veterinary": {
    id: "pet-care-veterinary", label: "Pet Care & Veterinary Shop",
    domain: "medical-care",
    builder: { identityTitle: "Clinic identity", nameLabel: "Pet Care name", namePlaceholder: "e.g. Pet Care & Veterinary Shop", taglinePlaceholder: "A short line visitors see first", brandTitle: "Pet Care & Veterinary Shop brand identity", brandNote: "Choose a curated identity for your pet care & veterinary shop style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Pet Care highlights", heroPlaceholder: "Wide photo of your space or signature service", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Appointments", note: "Booked consultations and treatments." }, { id: "mode1", title: "Walk-ins & appointments", note: "Walk-ins welcome alongside appointments." }, { id: "mode2", title: "Consultation first", note: "Start with a consultation, then book treatment." }], categoriesTitle: "Services & treatments", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "SERVICE", itemNameLabel: "Service / treatment name", itemNamePlaceholder: "e.g. Service / treatment name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Care tags", itemOptionsLabel: "Service options", itemOptions: ["Practitioner", "Duration", "Follow-up included"], itemTagGroups: [{ label: "Care tags", options: ["Licensed practitioners", "Family friendly", "Same-day appointments"] }], serviceTitle: "Appointments & services", serviceNote: "These actions appear on your public page. Book Appointment is the main visitor action.", primaryActionLabel: "Book Appointment", secondaryActionLabel: "Walk-ins Welcome", callActionLabel: "Call Clinic", statusToggleLabel: "Live clinic status", statusLabel: "Clinic status", statusPlaceholder: "Vets available today", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Pet Care & Veterinary Shop updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Clinic identity", checklistService: "Appointments & services enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "PET CARE", hours: "Mon–Sat · 08:00–20:00",
    brandPrimaryColor: "#365314", brandAccentColor: "#84CC16", brandSurfaceColor: "#F7FEE7", brandTextColor: "#1A2E05",
    categorySuggestions: ["Veterinary Care", "Pet Food & Supplies", "Grooming", "Vaccinations", "Accessories & Toys"],
    tagSuggestions: ["Caring Vets", "Healthy Pets", "Pet Grooming", "Quality Food", "Trusted Advice"],
    baristaStatus: "Vets available today",
    ctaLabel: "View Services", orderLabel: "Book Appointment", pickupLabel: "Walk-ins Welcome", callLabel: "Call Clinic",
    statusLabel: "Clinic status", communityLabel: "Happy pets", menuTitle: "Services & Products", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "appointmentNote", label: "appointment note", kind: "note" }, { key: "vaccinationNote", label: "vaccination note", kind: "note" }, { key: "groomingNote", label: "grooming note", kind: "note" }],
  },
  "custom-business-other": {
    id: "custom-business-other", label: "Custom Business / Other",
    domain: "custom",
    builder: { identityTitle: "Business identity", nameLabel: "Custom Business / Other name", namePlaceholder: "e.g. Custom Business / Other", taglinePlaceholder: "A short line visitors see first", brandTitle: "Custom Business / Other brand identity", brandNote: "Choose a curated identity for your custom business / other style, or fine-tune the primary and accent colors. The choice updates the live preview, the public view, and the QR colors immediately.", vibeLabel: "Custom Business / Other highlights", heroPlaceholder: "Wide photo of your space or signature item", serviceModeTitle: "How visitors book with you", serviceModes: [{ id: "mode0", title: "Book / enquire", note: "Book or send an enquiry and we confirm." }, { id: "mode1", title: "In person", note: "Visit us in person during opening hours." }, { id: "mode2", title: "Packages", note: "Ready-made packages you can tailor with us." }], categoriesTitle: "Categories", categoriesNote: "Edit the category names and move them into the order visitors will browse.", itemEyebrow: "ITEM", itemNameLabel: "Item / service name", itemNamePlaceholder: "e.g. Item / service name", itemDescriptionPlaceholder: "A short, clear description visitors can act on.", itemTagsLabel: "Highlights", itemOptionsLabel: "Item options", itemOptions: ["Option", "Duration", "Tier"], itemTagGroups: [{ label: "Highlights", options: ["Quality service", "Custom options", "Customer care"] }], serviceTitle: "Bookings & services", serviceNote: "These actions appear on your public page. Book / Order is the main visitor action.", primaryActionLabel: "Book / Order", secondaryActionLabel: "Pickup Available", callActionLabel: "Call Us", statusToggleLabel: "Live business status", statusLabel: "Business status", statusPlaceholder: "Serving customers now", statusNotePlaceholder: "Anything visitors should know right now", communityTitle: "Custom Business / Other updates", communityNote: "Share offers, events or announcements below the listings.", communityPlaceholder: "e.g. Weekend offer", checklistIdentity: "Business identity", checklistService: "Bookings & services enabled", publishLabel: "Publish QR", centerLogoLabel: "Center logo on QR", showWifi: false, showTableControls: false, showDietaryTags: false }, badgeTemplate: "CUSTOM", hours: "Daily · 08:00–20:00",
    brandPrimaryColor: "#14532D", brandAccentColor: "#D97706", brandSurfaceColor: "#FBFAF7", brandTextColor: "#292524",
    categorySuggestions: ["Offerings", "Services", "Packages", "Specials", "Contact"],
    tagSuggestions: ["Quality Service", "Custom Offerings", "Special Packages", "Customer Care", "Visit Us"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Offerings", orderLabel: "Book / Order", pickupLabel: "Pickup Available", callLabel: "Call Us",
    statusLabel: "Business status", communityLabel: "Our community", menuTitle: "Offerings", menuEyebrow: "OUR OFFERINGS",
    extras: [{ key: "offerNote", label: "offer note", kind: "note" }, { key: "bookingNote", label: "booking note", kind: "note" }, { key: "serviceAreaNote", label: "service Area note", kind: "note" }],
  },
};

export const remainingSectorIds = Object.keys(remainingSectorConfigs) as RemainingSectorId[];

export function emptySectorSettings(sectorId: RemainingSectorId): SectorSettings {
  const config = remainingSectorConfigs[sectorId];
  const base = emptyCafeSettings();
  const extras = Object.fromEntries((Array.isArray(config.extras) ? config.extras : []).map((extra) => [extra.key, extra.kind === "toggleNote" ? false : ""])) as unknown as SectorSettingsExtras;
  return {
    ...base,
    tagline: "", heroImageUrl: "", vibeTags: [],
    hours: config.hours,
    wifiEnabled: config.builder.showWifi, wifiSsid: "", wifiPassword: "",
    tableOrderingEnabled: false, tableNumberFrom: "", tableNumberTo: "",
    takeawayEnabled: false, callBaristaEnabled: true, moodFilters: [], moodFilter: "",
    serviceMode: "SIGNATURE",
    sharedTableEnabled: false, baristaStatusEnabled: false, baristaStatus: config.baristaStatus,
    brandPrimaryColor: config.brandPrimaryColor, brandAccentColor: config.brandAccentColor,
    brandSurfaceColor: config.brandSurfaceColor, brandTextColor: config.brandTextColor,
    badgeTemplate: config.badgeTemplate,
    categoryOrder: Array.isArray(config.categorySuggestions) ? config.categorySuggestions.filter((category): category is string => typeof category === "string") : [],
    ...extras,
    pickupEnabled: typeof extras.pickupEnabled === "boolean" ? extras.pickupEnabled : true,
  };
}

export function sectorSettingsKey(sectorId: string): string | null {
  const map: Record<string, string> = {
    "beauty-salon-spa": "beauty",
    "barbershop-grooming": "barber",
    "gym-fitness-center": "gym",
    "yoga-pilates-studio": "yoga",
    "dental-clinic-care": "dental",
    "medical-clinic-specialist": "medical",
    "pharmacy-medical-supplies": "pharmacy",
    "optical-eyewear-shop": "optical",
    "boutique-clothing-store": "boutique",
    "footwear-accessories": "footwear",
    "electronics-mobile-shop": "electronics",
    "supermarket-grocery": "supermarket",
    "cosmetics-perfume-skincare": "cosmetics",
    "furniture-home-decor": "furniture",
    "hardware-construction": "hardware",
    "bookstore-stationery-gifts": "bookstore",
    "jewelry-watch-shop": "jewelry",
    "hotel-resort": "hotel",
    "guesthouse-bnb": "guesthouse",
    "tour-travel-agency": "travel",
    "car-rental-shuttle": "carRental",
    "auto-service-garage": "autoService",
    "car-wash-detailing": "carWash",
    "phone-laptop-repair": "deviceRepair",
    "home-maintenance": "homeMaintenance",
    "cleaning-housekeeping": "cleaning",
    "printing-design-copy": "printing",
    "event-planner-decoration": "events",
    "photography-videography": "photo",
    "training-academy-tutoring": "academy",
    "laundry-dry-cleaning": "laundry",
    "pet-care-veterinary": "petCare",
    "custom-business-other": "custom",
  };
  return map[sectorId] ?? null;
}

/** Shared public-shell labels for a remaining sector (wizard preview + /r/... identical). */
export function sectorShellLabels(sectorId: RemainingSectorId, businessName: string) {
  const c = remainingSectorConfigs[sectorId];
  const b = c.builder;
  const serviceDomains = ["fitness", "medical-care", "professional-services", "auto-home-services", "events-creative", "education", "custom"];
  const servicesSectorIds: RemainingSectorId[] = ["auto-service-garage", "car-wash-detailing", "phone-laptop-repair", "home-maintenance", "cleaning-housekeeping", "printing-design-copy"];
  const customSectorIds: RemainingSectorId[] = ["event-planner-decoration", "photography-videography", "training-academy-tutoring", "laundry-dry-cleaning", "pet-care-veterinary", "custom-business-other"];
  const serviceGroup: "services" | "custom" | undefined = servicesSectorIds.includes(sectorId) ? "services" : customSectorIds.includes(sectorId) ? "custom" : undefined;
  const inquiry = c.domain !== "retail";
  const beautyActionLabels: Partial<Record<RemainingSectorId, string>> = {
    "beauty-salon-spa": "Book Now",
    "barbershop-grooming": "Book Now",
    "dental-clinic-care": "Book Appointment",
    "medical-clinic-specialist": "Book Appointment",
    "gym-fitness-center": "Join Class",
    "yoga-pilates-studio": "Select Plan",
    "pharmacy-medical-supplies": "Add to Bag",
    "optical-eyewear-shop": "Inquire / Order",
  };
  const noun = b.itemEyebrow.toLowerCase();
  return {
    menuLabel: c.label, ctaLabel: c.ctaLabel, orderLabel: c.orderLabel, pickupLabel: c.pickupLabel,
    callLabel: c.callLabel, statusLabel: c.statusLabel, communityLabel: c.communityLabel,
    menuTitle: c.menuTitle, menuEyebrow: c.menuEyebrow,
    contactTitle: `Contact ${businessName}`,
    orderSheetTitle: c.orderLabel,
    itemName: `${b.itemNameLabel.replace(/ name$/i, "")} name`,
    itemEmpty: `Your ${noun}s will appear here.`,
    categoriesEmpty: `Add ${noun}s to see categories`,
    addLabel: inquiry ? "Enquire" : "Reserve",
    drawerLabel: c.label, navLabel: `${c.label} navigation`, categoriesLabel: b.categoriesTitle,
    closeLabel: `Close ${c.orderLabel.toLowerCase()}`,
    tableLabel: "Preferred date / time",
    sharedLabel: "Share with a companion",
    sharedNote: `Let ${businessName} know this enquiry is for more than one person.`,
    cartEmpty: inquiry ? `Choose a ${noun} above and add it to your enquiry.` : `Choose a ${noun} and add it to your reservation.`,
    paymentLabel: "How would you like to pay?",
    confirmLabel: c.orderLabel, payLabel: "Pay now",
    againLabel: "Restore my last enquiry",
    heroLabel: `${c.label} cover`, socialLabel: `${c.label} social profiles`, promoLabel: `${c.label} offers`,
    eventFallback: "Update", brandFallback: businessName || c.label,
    modeLabel: c.menuEyebrow, filterLabel: "Highlights",
    actionMode: (inquiry ? "inquiry" : "order") as "inquiry" | "order",
    retail: c.domain === "retail",
    beautyActionLabel: beautyActionLabels[sectorId],
    beauty: c.domain === "beauty-wellness" || sectorId === "yoga-pilates-studio",
    hospitality: sectorId === "hotel-resort" || sectorId === "guesthouse-bnb",
    services: serviceDomains.includes(c.domain),
    serviceSectorId: sectorId,
    serviceGroup,
    inquiryNote: `Send this enquiry to ${businessName} and we will confirm availability.`,
    inquiryConfirmLabel: c.orderLabel,
  };
}
