import { emptyCafeSettings, type CafeSettings } from "./cafe";
import { restaurantBrandPresets, restaurantPaymentPresets } from "./restaurant";

/** Shared-shell settings for the 33 remaining sectors. Each sector extends CafeSettings
 * with its own fields (kept distinct in payload schemas) while reusing the Cafe 4-step
 * builder skeleton and CafeLivePreview public chrome. Food sectors keep their own files. */
export type SectorSettingsExtras = { [key: string]: string | boolean | string[] | { title: string; text: string; imageUrl: string; link: string }[] | { title: string; text: string; link: string }[] | Record<string, boolean> | Record<string, string> | { id: string; name: string; enabled: boolean; link: string; note: string }[] | { platform: string; label: string; url: string }[] };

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

export type RemainingSectorConfig = {
  id: RemainingSectorId;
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
    id: "beauty-salon-spa", label: "Beauty Salon & Spa", badgeTemplate: "BEAUTY", hours: "Mon–Sat · 08:00–20:00",
    brandPrimaryColor: "#831843", brandAccentColor: "#DB2777", brandSurfaceColor: "#FDF2F8", brandTextColor: "#500724",
    categorySuggestions: ["Hair Services", "Skin & Facials", "Nails & Lashes", "Spa & Massage", "Bridal Packages"],
    tagSuggestions: ["Hair Studio", "Skin Care", "Nail Art", "Spa Rituals", "Bridal Beauty"],
    baristaStatus: "Stylists available now",
    ctaLabel: "View Services", orderLabel: "Book Appointment", pickupLabel: "Walk-ins Welcome", callLabel: "Call Salon",
    statusLabel: "Salon status", communityLabel: "Community at the salon", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "appointmentNote", label: "appointment note", kind: "note" }, { key: "walkInEnabled", label: "Walk-ins welcome", kind: "toggleNote", description: "Accept walk-in clients alongside bookings." }, { key: "specialistNote", label: "specialist note", kind: "note" }],
  },
  "barbershop-grooming": {
    id: "barbershop-grooming", label: "Barbershop & Grooming", badgeTemplate: "BARBER", hours: "Mon–Sat · 08:00–21:00",
    brandPrimaryColor: "#111827", brandAccentColor: "#B45309", brandSurfaceColor: "#F8F7F4", brandTextColor: "#111827",
    categorySuggestions: ["Haircuts", "Shaves & Beard Care", "Kids Cuts", "Grooming Packages", "Hair Colour"],
    tagSuggestions: ["Classic Cuts", "Hot Towel Shave", "Beard Trim", "Walk-ins Welcome", "Master Barbers"],
    baristaStatus: "Chairs available now",
    ctaLabel: "View Services", orderLabel: "Book a Chair", pickupLabel: "Walk-ins Welcome", callLabel: "Call Barbershop",
    statusLabel: "Barbershop status", communityLabel: "Community at the barbershop", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "walkInEnabled", label: "Walk-ins welcome", kind: "toggleNote", description: "Accept walk-ins alongside appointments." }, { key: "barberNote", label: "barber note", kind: "note" }],
  },
  "gym-fitness-center": {
    id: "gym-fitness-center", label: "Gym & Fitness Center", badgeTemplate: "GYM", hours: "Daily · 05:00–23:00",
    brandPrimaryColor: "#052E16", brandAccentColor: "#16A34A", brandSurfaceColor: "#F0FDF4", brandTextColor: "#052E16",
    categorySuggestions: ["Memberships", "Personal Training", "Group Classes", "Nutrition Plans", "Recovery & Spa"],
    tagSuggestions: ["Strength Training", "Cardio Zone", "Personal Training", "Group Classes", "Open Early & Late"],
    baristaStatus: "Open for workouts",
    ctaLabel: "View Plans & Classes", orderLabel: "Join Now", pickupLabel: "Book a Class", callLabel: "Call Studio",
    statusLabel: "Studio status", communityLabel: "Community here", menuTitle: "Plans & Classes", menuEyebrow: "OUR OFFERINGS",
    extras: [{ key: "trialNote", label: "trial note", kind: "note" }, { key: "membershipNote", label: "membership note", kind: "note" }, { key: "trainerNote", label: "trainer note", kind: "note" }],
  },
  "yoga-pilates-studio": {
    id: "yoga-pilates-studio", label: "Yoga, Pilates & Wellness Studio", badgeTemplate: "YOGA", hours: "Daily · 06:00–21:00",
    brandPrimaryColor: "#134E4A", brandAccentColor: "#0D9488", brandSurfaceColor: "#F0FDFA", brandTextColor: "#042F2E",
    categorySuggestions: ["Yoga Classes", "Pilates Sessions", "Meditation & Breathwork", "Private Sessions", "Wellness Retreats"],
    tagSuggestions: ["Morning Yoga", "Pilates Reformer", "Mindfulness", "All Levels Welcome", "Sunrise Sessions"],
    baristaStatus: "Classes in session",
    ctaLabel: "View Plans & Classes", orderLabel: "Join Now", pickupLabel: "Book a Class", callLabel: "Call Studio",
    statusLabel: "Studio status", communityLabel: "Community here", menuTitle: "Plans & Classes", menuEyebrow: "OUR OFFERINGS",
    extras: [{ key: "classScheduleNote", label: "class Schedule note", kind: "note" }, { key: "trialClassEnabled", label: "Free trial class", kind: "toggleNote", description: "Offer a first trial class for new members." }, { key: "matRentalNote", label: "mat Rental note", kind: "note" }],
  },
  "dental-clinic-care": {
    id: "dental-clinic-care", label: "Dental Clinic & Oral Care", badgeTemplate: "DENTAL", hours: "Mon–Sat · 08:00–20:00",
    brandPrimaryColor: "#0C4A6E", brandAccentColor: "#0284C7", brandSurfaceColor: "#F0F9FF", brandTextColor: "#082F49",
    categorySuggestions: ["General Dentistry", "Cosmetic Dentistry", "Orthodontics", "Implants & Surgery", "Checkups & Cleaning"],
    tagSuggestions: ["Gentle Care", "Whitening", "Implants", "Braces", "Family Dentistry"],
    baristaStatus: "Appointments today",
    ctaLabel: "View Services", orderLabel: "Book Appointment", pickupLabel: "Walk-ins Welcome", callLabel: "Call Clinic",
    statusLabel: "Clinic status", communityLabel: "Care at our clinic", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "appointmentNote", label: "appointment note", kind: "note" }, { key: "emergencyNote", label: "emergency note", kind: "note" }, { key: "insuranceNote", label: "insurance note", kind: "note" }],
  },
  "medical-clinic-specialist": {
    id: "medical-clinic-specialist", label: "Medical Clinic & Specialist Center", badgeTemplate: "CLINIC", hours: "Mon–Sat · 08:00–21:00",
    brandPrimaryColor: "#164E63", brandAccentColor: "#0891B2", brandSurfaceColor: "#ECFEFF", brandTextColor: "#083344",
    categorySuggestions: ["General Practice", "Specialist Consults", "Diagnostics & Labs", "Vaccinations", "Follow-up Care"],
    tagSuggestions: ["Specialist Care", "Lab Testing", "Vaccinations", "Same-Day Appointments", "Family Medicine"],
    baristaStatus: "Doctors available today",
    ctaLabel: "View Services", orderLabel: "Book Appointment", pickupLabel: "Walk-ins Welcome", callLabel: "Call Clinic",
    statusLabel: "Clinic status", communityLabel: "Care at our clinic", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "appointmentNote", label: "appointment note", kind: "note" }, { key: "emergencyNote", label: "emergency note", kind: "note" }, { key: "insuranceNote", label: "insurance note", kind: "note" }],
  },
  "pharmacy-medical-supplies": {
    id: "pharmacy-medical-supplies", label: "Pharmacy & Medical Supplies", badgeTemplate: "PHARMACY", hours: "Daily · 07:00–22:00",
    brandPrimaryColor: "#064E3B", brandAccentColor: "#059669", brandSurfaceColor: "#ECFDF5", brandTextColor: "#022C22",
    categorySuggestions: ["Prescription Medicines", "Over-the-Counter", "Vitamins & Supplements", "Medical Supplies", "Baby & Mother Care"],
    tagSuggestions: ["Licensed Pharmacy", "Health Essentials", "Vitamins", "Medical Devices", "Fast Service"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Products", orderLabel: "Order Medicines", pickupLabel: "Pickup Available", callLabel: "Call Pharmacy",
    statusLabel: "Pharmacy status", communityLabel: "Community care", menuTitle: "Products", menuEyebrow: "OUR PRODUCTS",
    extras: [{ key: "prescriptionNote", label: "prescription note", kind: "note" }, { key: "deliveryEnabled", label: "Medicine delivery", kind: "toggleNote", description: "Deliver medicines to nearby addresses." }, { key: "deliveryNote", label: "delivery note", kind: "note" }],
  },
  "optical-eyewear-shop": {
    id: "optical-eyewear-shop", label: "Optical & Eyewear Shop", badgeTemplate: "OPTICAL", hours: "Mon–Sat · 08:30–19:30",
    brandPrimaryColor: "#1E3A8A", brandAccentColor: "#2563EB", brandSurfaceColor: "#EFF6FF", brandTextColor: "#172554",
    categorySuggestions: ["Eyeglasses & Frames", "Sunglasses", "Contact Lenses", "Eye Exams", "Repairs & Accessories"],
    tagSuggestions: ["Designer Frames", "Eye Exams", "Contact Lenses", "Same-Day Fitting", "UV Protection"],
    baristaStatus: "Eye exams today",
    ctaLabel: "View Eyewear", orderLabel: "Book Eye Exam", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Eyewear", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "eyeExamNote", label: "eye Exam note", kind: "note" }, { key: "appointmentNote", label: "appointment note", kind: "note" }, { key: "repairNote", label: "repair note", kind: "note" }],
  },
  "boutique-clothing-store": {
    id: "boutique-clothing-store", label: "Boutique & Clothing Store", badgeTemplate: "BOUTIQUE", hours: "Daily · 09:00–21:00",
    brandPrimaryColor: "#701A75", brandAccentColor: "#C026D3", brandSurfaceColor: "#FDF4FF", brandTextColor: "#4A044E",
    categorySuggestions: ["New Arrivals", "Dresses & Occasion Wear", "Tops & Bottoms", "Outerwear", "Sale & Clearance"],
    tagSuggestions: ["New Season", "Curated Styles", "Occasion Wear", "Personal Styling", "Limited Pieces"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "newArrivalNote", label: "new Arrival note", kind: "note" }, { key: "stylingNote", label: "styling note", kind: "note" }, { key: "tailoringNote", label: "tailoring note", kind: "note" }],
  },
  "footwear-accessories": {
    id: "footwear-accessories", label: "Footwear & Accessories Shop", badgeTemplate: "FOOTWEAR", hours: "Daily · 09:00–21:00",
    brandPrimaryColor: "#78350F", brandAccentColor: "#D97706", brandSurfaceColor: "#FFFBEB", brandTextColor: "#451A03",
    categorySuggestions: ["Shoes & Sneakers", "Sandals & Slides", "Bags & Wallets", "Belts & Accessories", "Kids Footwear"],
    tagSuggestions: ["Comfort Fit", "Latest Styles", "Leather Goods", "Everyday Accessories", "Family Sizes"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "sizeNote", label: "size note", kind: "note" }, { key: "repairNote", label: "repair note", kind: "note" }, { key: "deliveryNote", label: "delivery note", kind: "note" }],
  },
  "electronics-mobile-shop": {
    id: "electronics-mobile-shop", label: "Electronics, Mobile & Accessories", badgeTemplate: "ELECTRONICS", hours: "Daily · 08:00–21:00",
    brandPrimaryColor: "#1E293B", brandAccentColor: "#0EA5E9", brandSurfaceColor: "#F8FAFC", brandTextColor: "#0F172A",
    categorySuggestions: ["Smartphones & Tablets", "Audio & Wearables", "Accessories & Chargers", "Laptops & Computers", "Home Electronics"],
    tagSuggestions: ["Latest Phones", "Genuine Accessories", "Warranty Included", "Trade-in Available", "Expert Advice"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "warrantyNote", label: "warranty note", kind: "note" }, { key: "tradeInNote", label: "trade In note", kind: "note" }, { key: "repairNote", label: "repair note", kind: "note" }],
  },
  "supermarket-grocery": {
    id: "supermarket-grocery", label: "Supermarket, Grocery & Mini-Mart", badgeTemplate: "GROCERY", hours: "Daily · 07:00–22:00",
    brandPrimaryColor: "#365314", brandAccentColor: "#65A30D", brandSurfaceColor: "#F7FEE7", brandTextColor: "#1A2E05",
    categorySuggestions: ["Fresh Produce", "Pantry & Staples", "Dairy & Bakery", "Household Essentials", "Beverages & Snacks"],
    tagSuggestions: ["Fresh Daily", "Best Prices", "Family Essentials", "Local Produce", "Weekly Deals"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "deliveryEnabled", label: "Grocery delivery", kind: "toggleNote", description: "Deliver groceries to nearby homes." }, { key: "dealsNote", label: "deals note", kind: "note" }, { key: "bulkNote", label: "bulk note", kind: "note" }],
  },
  "cosmetics-perfume-skincare": {
    id: "cosmetics-perfume-skincare", label: "Cosmetics, Perfume & Skincare Shop", badgeTemplate: "COSMETICS", hours: "Daily · 09:00–21:00",
    brandPrimaryColor: "#831843", brandAccentColor: "#DB2777", brandSurfaceColor: "#FDF2F8", brandTextColor: "#500724",
    categorySuggestions: ["Skincare", "Makeup", "Perfumes & Fragrance", "Hair Care", "Gift Sets"],
    tagSuggestions: ["Skin Care Experts", "Signature Scents", "Makeup Essentials", "Gift Sets", "Beauty Advice"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "skinConsultNote", label: "skin Consult note", kind: "note" }, { key: "giftWrapNote", label: "gift Wrap note", kind: "note" }, { key: "sampleNote", label: "sample note", kind: "note" }],
  },
  "furniture-home-decor": {
    id: "furniture-home-decor", label: "Furniture & Home Decor Store", badgeTemplate: "FURNITURE", hours: "Daily · 09:00–20:00",
    brandPrimaryColor: "#451A03", brandAccentColor: "#B45309", brandSurfaceColor: "#FFFBEB", brandTextColor: "#291004",
    categorySuggestions: ["Living Room", "Bedroom", "Dining & Kitchen", "Decor & Lighting", "Office Furniture"],
    tagSuggestions: ["Home Makeovers", "Custom Furniture", "Decor Ideas", "Delivery Available", "Quality Craft"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "deliveryEnabled", label: "Furniture delivery", kind: "toggleNote", description: "Deliver and assemble furniture at home." }, { key: "customOrderNote", label: "custom Order note", kind: "note" }, { key: "showroomNote", label: "showroom note", kind: "note" }],
  },
  "hardware-construction": {
    id: "hardware-construction", label: "Hardware & Construction Materials", badgeTemplate: "HARDWARE", hours: "Mon–Sat · 07:30–19:00",
    brandPrimaryColor: "#7C2D12", brandAccentColor: "#EA580C", brandSurfaceColor: "#FFF7ED", brandTextColor: "#431407",
    categorySuggestions: ["Tools & Equipment", "Building Materials", "Paint & Finishes", "Plumbing & Electrical", "Safety Gear"],
    tagSuggestions: ["Pro Tools", "Building Supplies", "Bulk Pricing", "Expert Advice", "Same-Day Pickup"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "bulkPricingNote", label: "bulk Pricing note", kind: "note" }, { key: "deliveryNote", label: "delivery note", kind: "note" }, { key: "expertAdviceNote", label: "expert Advice note", kind: "note" }],
  },
  "bookstore-stationery-gifts": {
    id: "bookstore-stationery-gifts", label: "Bookstore, Stationery & Gifts", badgeTemplate: "BOOKS", hours: "Daily · 08:00–21:00",
    brandPrimaryColor: "#713F12", brandAccentColor: "#CA8A04", brandSurfaceColor: "#FEFCE8", brandTextColor: "#422006",
    categorySuggestions: ["Books & Fiction", "Children & Education", "Stationery", "Gifts & Cards", "School Supplies"],
    tagSuggestions: ["Book Lovers", "School Essentials", "Gift Ideas", "Reading Corner", "New Titles"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "giftWrapNote", label: "gift Wrap note", kind: "note" }, { key: "orderNote", label: "order note", kind: "note" }, { key: "readingClubNote", label: "reading Club note", kind: "note" }],
  },
  "jewelry-watch-shop": {
    id: "jewelry-watch-shop", label: "Jewelry & Watch Shop", badgeTemplate: "JEWELRY", hours: "Mon–Sat · 09:00–20:00",
    brandPrimaryColor: "#713F12", brandAccentColor: "#D97706", brandSurfaceColor: "#FFFBEB", brandTextColor: "#422006",
    categorySuggestions: ["Gold & Silver Jewelry", "Watches", "Bridal Collections", "Repairs & Resizing", "Gift Pieces"],
    tagSuggestions: ["Fine Gold", "Luxury Watches", "Bridal Sets", "Expert Repairs", "Certified Pieces"],
    baristaStatus: "Serving customers now",
    ctaLabel: "View Collection", orderLabel: "Order / Reserve", pickupLabel: "Pickup Available", callLabel: "Call Shop",
    statusLabel: "Shop status", communityLabel: "Community here", menuTitle: "Collection", menuEyebrow: "OUR COLLECTION",
    extras: [{ key: "repairNote", label: "repair note", kind: "note" }, { key: "customOrderNote", label: "custom Order note", kind: "note" }, { key: "appraisalNote", label: "appraisal note", kind: "note" }],
  },
  "hotel-resort": {
    id: "hotel-resort", label: "Hotel & Resort", badgeTemplate: "HOTEL", hours: "Reception · 24 hours",
    brandPrimaryColor: "#0F2A43", brandAccentColor: "#C9A227", brandSurfaceColor: "#F8F6F1", brandTextColor: "#0F172A",
    categorySuggestions: ["Rooms & Suites", "Dining & Bar", "Spa & Wellness", "Events & Weddings", "Tours & Transfers"],
    tagSuggestions: ["Ocean Views", "Fine Dining", "Spa & Pool", "Weddings & Events", "24/7 Concierge"],
    baristaStatus: "Welcoming guests now",
    ctaLabel: "View Rooms", orderLabel: "Book Your Stay", pickupLabel: "Concierge Desk", callLabel: "Call Hotel",
    statusLabel: "Hotel status", communityLabel: "Life at the resort", menuTitle: "Rooms & Experiences", menuEyebrow: "STAY WITH US",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "amenitiesNote", label: "amenities note", kind: "note" }, { key: "airportTransferEnabled", label: "Airport transfer", kind: "toggleNote", description: "Offer airport pickup and drop-off." }, { key: "transferNote", label: "transfer note", kind: "note" }],
  },
  "guesthouse-bnb": {
    id: "guesthouse-bnb", label: "Guesthouse & Bed & Breakfast", badgeTemplate: "GUESTHOUSE", hours: "Check-in · 12:00–22:00",
    brandPrimaryColor: "#365314", brandAccentColor: "#65A30D", brandSurfaceColor: "#F7FEE7", brandTextColor: "#1A2E05",
    categorySuggestions: ["Rooms & Breakfast", "Family Suites", "Garden & Terrace", "Local Tours", "Long Stays"],
    tagSuggestions: ["Home Comforts", "Fresh Breakfast", "Garden Stay", "Local Guidance", "Peaceful Nights"],
    baristaStatus: "Welcoming guests now",
    ctaLabel: "View Rooms", orderLabel: "Book Your Stay", pickupLabel: "Breakfast Included", callLabel: "Call Guesthouse",
    statusLabel: "Guesthouse status", communityLabel: "Life at the guesthouse", menuTitle: "Rooms", menuEyebrow: "STAY WITH US",
    extras: [{ key: "breakfastNote", label: "breakfast note", kind: "note" }, { key: "checkInNote", label: "check In note", kind: "note" }, { key: "tourNote", label: "tour note", kind: "note" }],
  },
  "tour-travel-agency": {
    id: "tour-travel-agency", label: "Tour Operator & Travel Agency", badgeTemplate: "TRAVEL", hours: "Mon–Sat · 08:30–18:30",
    brandPrimaryColor: "#083344", brandAccentColor: "#06B6D4", brandSurfaceColor: "#ECFEFF", brandTextColor: "#164E63",
    categorySuggestions: ["Tours & Excursions", "Holiday Packages", "Flights & Hotels", "Group & Corporate Travel", "Visa & Advisory"],
    tagSuggestions: ["Expert Guides", "Custom Itineraries", "Best Routes", "Group Travel", "Travel Advisory"],
    baristaStatus: "Trips departing soon",
    ctaLabel: "View Tours", orderLabel: "Book a Trip", pickupLabel: "Pickup Available", callLabel: "Call Agency",
    statusLabel: "Travel desk status", communityLabel: "Stories from travellers", menuTitle: "Tours & Packages", menuEyebrow: "OUR TRIPS",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "itineraryNote", label: "itinerary note", kind: "note" }, { key: "groupNote", label: "group note", kind: "note" }],
  },
  "car-rental-shuttle": {
    id: "car-rental-shuttle", label: "Car Rental & Shuttle Service", badgeTemplate: "CAR RENTAL", hours: "Daily · 06:00–22:00",
    brandPrimaryColor: "#0F172A", brandAccentColor: "#F59E0B", brandSurfaceColor: "#F8FAFC", brandTextColor: "#020617",
    categorySuggestions: ["Cars for Hire", "SUVs & 4x4", "Airport Transfers", "Shuttle Routes", "Monthly Rentals"],
    tagSuggestions: ["Clean Cars", "Airport Pickup", "Flexible Rental", "Shuttle Service", "Best Rates"],
    baristaStatus: "Vehicles ready now",
    ctaLabel: "View Vehicles", orderLabel: "Book a Vehicle", pickupLabel: "Pickup Available", callLabel: "Call Rentals",
    statusLabel: "Rental desk status", communityLabel: "On the road with us", menuTitle: "Vehicles & Routes", menuEyebrow: "OUR FLEET",
    extras: [{ key: "pickupNote", label: "pickup note", kind: "note" }, { key: "driverNote", label: "driver note", kind: "note" }, { key: "monthlyNote", label: "monthly note", kind: "note" }],
  },
  "auto-service-garage": {
    id: "auto-service-garage", label: "Auto Service, Garage & Spare Parts", badgeTemplate: "AUTO SERVICE", hours: "Mon–Sat · 08:00–18:00",
    brandPrimaryColor: "#111827", brandAccentColor: "#DC2626", brandSurfaceColor: "#F8F7F4", brandTextColor: "#111827",
    categorySuggestions: ["Engine & Diagnostics", "Brakes & Suspension", "Oil & Maintenance", "Spare Parts", "Body & Paint"],
    tagSuggestions: ["Certified Mechanics", "Fast Diagnostics", "Genuine Parts", "All Vehicle Types", "Warranty Service"],
    baristaStatus: "Taking bookings now",
    ctaLabel: "View Services", orderLabel: "Book Service", pickupLabel: "Pickup Available", callLabel: "Call Service Desk",
    statusLabel: "Service status", communityLabel: "Workshop life", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "partsNote", label: "parts note", kind: "note" }, { key: "estimateNote", label: "estimate note", kind: "note" }],
  },
  "car-wash-detailing": {
    id: "car-wash-detailing", label: "Car Wash & Detailing", badgeTemplate: "CAR WASH", hours: "Daily · 07:00–20:00",
    brandPrimaryColor: "#0C4A6E", brandAccentColor: "#0284C7", brandSurfaceColor: "#F0F9FF", brandTextColor: "#082F49",
    categorySuggestions: ["Exterior Wash", "Full Detailing", "Interior Cleaning", "Wax & Polish", "Monthly Packages"],
    tagSuggestions: ["Deep Clean", "Showroom Shine", "Interior Care", "Express Wash", "Member Deals"],
    baristaStatus: "Bays open now",
    ctaLabel: "View Services", orderLabel: "Book Service", pickupLabel: "Pickup Available", callLabel: "Call Service Desk",
    statusLabel: "Service status", communityLabel: "Workshop life", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "packageNote", label: "package note", kind: "note" }, { key: "bookingNote", label: "booking note", kind: "note" }, { key: "membershipNote", label: "membership note", kind: "note" }],
  },
  "phone-laptop-repair": {
    id: "phone-laptop-repair", label: "Phone & Laptop Repair Center", badgeTemplate: "REPAIR", hours: "Mon–Sat · 08:00–20:00",
    brandPrimaryColor: "#312E81", brandAccentColor: "#6366F1", brandSurfaceColor: "#EEF2FF", brandTextColor: "#1E1B4B",
    categorySuggestions: ["Phone Repairs", "Laptop & Computer Repairs", "Screens & Batteries", "Software & Data", "Accessories"],
    tagSuggestions: ["Fast Repairs", "Genuine Parts", "Data Safe", "Free Diagnostics", "Warranty Repairs"],
    baristaStatus: "Repairs in progress",
    ctaLabel: "View Services", orderLabel: "Book Service", pickupLabel: "Pickup Available", callLabel: "Call Service Desk",
    statusLabel: "Service status", communityLabel: "Workshop life", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "diagnosticNote", label: "diagnostic note", kind: "note" }, { key: "repairTimeNote", label: "repair Time note", kind: "note" }, { key: "dataNote", label: "data note", kind: "note" }],
  },
  "home-maintenance": {
    id: "home-maintenance", label: "Home Maintenance (Plumbing, Electrical, AC)", badgeTemplate: "MAINTENANCE", hours: "Mon–Sat · 08:00–19:00",
    brandPrimaryColor: "#7C2D12", brandAccentColor: "#EA580C", brandSurfaceColor: "#FFF7ED", brandTextColor: "#431407",
    categorySuggestions: ["Plumbing", "Electrical", "Air Conditioning", "Appliance Repair", "Renovation Help"],
    tagSuggestions: ["Trusted Technicians", "Same-Day Visits", "Transparent Pricing", "Guaranteed Work", "Emergency Callouts"],
    baristaStatus: "Technicians available now",
    ctaLabel: "View Services", orderLabel: "Book Service", pickupLabel: "Pickup Available", callLabel: "Call Service Desk",
    statusLabel: "Service status", communityLabel: "Workshop life", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "calloutNote", label: "callout note", kind: "note" }, { key: "emergencyEnabled", label: "Emergency callouts", kind: "toggleNote", description: "Accept urgent repair callouts." }, { key: "quoteNote", label: "quote note", kind: "note" }],
  },
  "cleaning-housekeeping": {
    id: "cleaning-housekeeping", label: "Cleaning & Housekeeping Service", badgeTemplate: "CLEANING", hours: "Mon–Sat · 07:00–19:00",
    brandPrimaryColor: "#134E4A", brandAccentColor: "#14B8A6", brandSurfaceColor: "#F0FDFA", brandTextColor: "#042F2E",
    categorySuggestions: ["Home Cleaning", "Office Cleaning", "Deep Cleaning", "Move-in & Move-out", "Regular Housekeeping"],
    tagSuggestions: ["Trusted Cleaners", "Eco Products", "Flexible Scheduling", "Deep Clean Experts", "Regular Plans"],
    baristaStatus: "Bookings open now",
    ctaLabel: "View Packages", orderLabel: "Book Cleaning", pickupLabel: "Home Visits", callLabel: "Call Cleaners",
    statusLabel: "Booking status", communityLabel: "Happy homes", menuTitle: "Packages", menuEyebrow: "OUR PACKAGES",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "suppliesNote", label: "supplies note", kind: "note" }, { key: "regularPlanNote", label: "regular Plan note", kind: "note" }],
  },
  "printing-design-copy": {
    id: "printing-design-copy", label: "Printing, Design & Copy Center", badgeTemplate: "PRINTING", hours: "Mon–Sat · 08:00–20:00",
    brandPrimaryColor: "#831843", brandAccentColor: "#DB2777", brandSurfaceColor: "#FDF2F8", brandTextColor: "#500724",
    categorySuggestions: ["Printing & Copying", "Graphic Design", "Branding & Logos", "Binding & Finishing", "Promotional Items"],
    tagSuggestions: ["Same-Day Printing", "Creative Design", "Bulk Orders", "Quality Finishes", "Business Cards"],
    baristaStatus: "Presses running now",
    ctaLabel: "View Services", orderLabel: "Place an Order", pickupLabel: "Pickup Available", callLabel: "Call Print Shop",
    statusLabel: "Print desk status", communityLabel: "Fresh from the press", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "turnaroundNote", label: "turnaround note", kind: "note" }, { key: "designNote", label: "design note", kind: "note" }, { key: "bulkNote", label: "bulk note", kind: "note" }],
  },
  "event-planner-decoration": {
    id: "event-planner-decoration", label: "Event Planner, Decoration & Rental", badgeTemplate: "EVENTS", hours: "Mon–Sat · 09:00–19:00",
    brandPrimaryColor: "#701A75", brandAccentColor: "#C026D3", brandSurfaceColor: "#FDF4FF", brandTextColor: "#4A044E",
    categorySuggestions: ["Wedding Planning", "Decoration & Styling", "Equipment Rental", "Corporate Events", "Birthday & Parties"],
    tagSuggestions: ["Full Planning", "Beautiful Decor", "Rental Packages", "Weddings & Parties", "Stress-Free Events"],
    baristaStatus: "Planning your event",
    ctaLabel: "View Packages", orderLabel: "Plan Your Event", pickupLabel: "Consultation", callLabel: "Call Planner",
    statusLabel: "Planning desk status", communityLabel: "Celebrations we craft", menuTitle: "Packages", menuEyebrow: "OUR PACKAGES",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "rentalNote", label: "rental note", kind: "note" }, { key: "consultationNote", label: "consultation note", kind: "note" }],
  },
  "photography-videography": {
    id: "photography-videography", label: "Photography & Videography Studio", badgeTemplate: "PHOTO", hours: "By appointment",
    brandPrimaryColor: "#111827", brandAccentColor: "#F59E0B", brandSurfaceColor: "#F8F7F4", brandTextColor: "#111827",
    categorySuggestions: ["Portrait Sessions", "Weddings & Events", "Product Photography", "Video Production", "Photo Printing"],
    tagSuggestions: ["Professional Shoots", "Wedding Stories", "Product Photos", "Cinematic Video", "Studio Sessions"],
    baristaStatus: "Studio open for bookings",
    ctaLabel: "View Packages", orderLabel: "Book a Session", pickupLabel: "Studio Sessions", callLabel: "Call Studio",
    statusLabel: "Studio status", communityLabel: "Recent work", menuTitle: "Packages", menuEyebrow: "OUR PACKAGES",
    extras: [{ key: "bookingNote", label: "booking note", kind: "note" }, { key: "packageNote", label: "package note", kind: "note" }, { key: "deliveryNote", label: "delivery note", kind: "note" }],
  },
  "training-academy-tutoring": {
    id: "training-academy-tutoring", label: "Training Center, Academy & Tutoring", badgeTemplate: "ACADEMY", hours: "Mon–Sat · 08:00–20:00",
    brandPrimaryColor: "#1E3A8A", brandAccentColor: "#2563EB", brandSurfaceColor: "#EFF6FF", brandTextColor: "#172554",
    categorySuggestions: ["Courses & Training", "Tutoring", "Language Classes", "Kids & Teens Programs", "Exam Preparation"],
    tagSuggestions: ["Expert Tutors", "Flexible Schedule", "Small Classes", "Certified Courses", "Progress Reports"],
    baristaStatus: "Enrolment open",
    ctaLabel: "View Courses", orderLabel: "Enrol Now", pickupLabel: "Book a Trial", callLabel: "Call Academy",
    statusLabel: "Admissions status", communityLabel: "Learning community", menuTitle: "Courses", menuEyebrow: "OUR COURSES",
    extras: [{ key: "enrollmentNote", label: "enrollment note", kind: "note" }, { key: "scheduleNote", label: "schedule note", kind: "note" }, { key: "trialNote", label: "trial note", kind: "note" }],
  },
  "laundry-dry-cleaning": {
    id: "laundry-dry-cleaning", label: "Laundry & Dry Cleaning Service", badgeTemplate: "LAUNDRY", hours: "Daily · 07:00–21:00",
    brandPrimaryColor: "#164E63", brandAccentColor: "#0891B2", brandSurfaceColor: "#ECFEFF", brandTextColor: "#083344",
    categorySuggestions: ["Wash & Fold", "Dry Cleaning", "Pressing & Ironing", "Express Service", "Pickup & Delivery"],
    tagSuggestions: ["Fresh & Clean", "Gentle Care", "Express Service", "Pickup Available", "Family Laundry"],
    baristaStatus: "Accepting orders now",
    ctaLabel: "View Services", orderLabel: "Drop Off Laundry", pickupLabel: "Pickup & Delivery", callLabel: "Call Laundry",
    statusLabel: "Laundry desk status", communityLabel: "Fresh & clean", menuTitle: "Services", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "turnaroundNote", label: "turnaround note", kind: "note" }, { key: "pickupEnabled", label: "Pickup & delivery", kind: "toggleNote", description: "Collect and deliver laundry nearby." }, { key: "pricingNote", label: "pricing note", kind: "note" }],
  },
  "pet-care-veterinary": {
    id: "pet-care-veterinary", label: "Pet Care & Veterinary Shop", badgeTemplate: "PET CARE", hours: "Mon–Sat · 08:00–20:00",
    brandPrimaryColor: "#365314", brandAccentColor: "#84CC16", brandSurfaceColor: "#F7FEE7", brandTextColor: "#1A2E05",
    categorySuggestions: ["Veterinary Care", "Pet Food & Supplies", "Grooming", "Vaccinations", "Accessories & Toys"],
    tagSuggestions: ["Caring Vets", "Healthy Pets", "Pet Grooming", "Quality Food", "Trusted Advice"],
    baristaStatus: "Vets available today",
    ctaLabel: "View Services", orderLabel: "Book Appointment", pickupLabel: "Walk-ins Welcome", callLabel: "Call Clinic",
    statusLabel: "Clinic status", communityLabel: "Happy pets", menuTitle: "Services & Products", menuEyebrow: "OUR SERVICES",
    extras: [{ key: "appointmentNote", label: "appointment note", kind: "note" }, { key: "vaccinationNote", label: "vaccination note", kind: "note" }, { key: "groomingNote", label: "grooming note", kind: "note" }],
  },
  "custom-business-other": {
    id: "custom-business-other", label: "Custom Business / Other", badgeTemplate: "CUSTOM", hours: "Daily · 08:00–20:00",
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
  const extras = Object.fromEntries(config.extras.map((extra) => [extra.key, extra.kind === "toggleNote" ? false : ""])) as unknown as SectorSettingsExtras;
  return {
    ...base,
    tagline: "", heroImageUrl: "", vibeTags: [],
    hours: config.hours,
    tableOrderingEnabled: false, tableNumberFrom: "", tableNumberTo: "",
    takeawayEnabled: false, callBaristaEnabled: true,
    sharedTableEnabled: false, baristaStatusEnabled: false, baristaStatus: config.baristaStatus,
    brandPrimaryColor: config.brandPrimaryColor, brandAccentColor: config.brandAccentColor,
    brandSurfaceColor: config.brandSurfaceColor, brandTextColor: config.brandTextColor,
    badgeTemplate: config.badgeTemplate,
    categoryOrder: [...config.categorySuggestions],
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
