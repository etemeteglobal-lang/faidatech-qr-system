
export const businessSectorIds = [
  "restaurant-dining",
  "cafe-coffee-shop",
  "bakery-pastry",
  "fast-food-takeaway",
  "juice-bar-smoothie",
  "lounge-bar-wine",
  "catering-event-food",
  "beauty-salon-spa",
  "barbershop-grooming",
  "gym-fitness-center",
  "yoga-pilates-studio",
  "dental-clinic-care",
  "medical-clinic-specialist",
  "pharmacy-medical-supplies",
  "optical-eyewear-shop",
  "boutique-clothing-store",
  "footwear-accessories",
  "electronics-mobile-shop",
  "supermarket-grocery",
  "cosmetics-perfume-skincare",
  "furniture-home-decor",
  "hardware-construction",
  "bookstore-stationery-gifts",
  "jewelry-watch-shop",
  "hotel-resort",
  "guesthouse-bnb",
  "tour-travel-agency",
  "car-rental-shuttle",
  "auto-service-garage",
  "car-wash-detailing",
  "phone-laptop-repair",
  "home-maintenance",
  "cleaning-housekeeping",
  "printing-design-copy",
  "event-planner-decoration",
  "photography-videography",
  "training-academy-tutoring",
  "laundry-dry-cleaning",
  "pet-care-veterinary",
  "custom-business-other",
] as const;

export type BusinessSectorId = (typeof businessSectorIds)[number];
export type BusinessDomainId = "food" | "beauty" | "retail" | "hospitality" | "services" | "custom";

export type BusinessDomain = {
  id: BusinessDomainId;
  label: string;
  description: string;
};

export type BusinessSector = {
  id: BusinessSectorId;
  domainId: BusinessDomainId;
  label: string;
  description: string;
  searchKeywords: readonly string[];
  presetTitle: string;
  presetCategory: string;
  imagePath?: string;
  imageFallbackPath: string;
  isCustom?: boolean;
};

const sectorImageMap: Record<string, string> = {
  "auto-service-garage": "jpg",
  "bakery-pastry": "jpg",
  "barbershop-grooming": "jpg",
  "beauty-salon-spa": "jpg",
  "bookstore-stationery-gifts": "jpg",
  "boutique-clothing-store": "jpg",
  "cafe-coffee-shop": "jpg",
  "car-rental-shuttle": "jpg",
  "car-wash-detailing": "jpg",
  "catering-event-food": "jpg",
  "cleaning-housekeeping": "jpg",
  "cosmetics-perfume-skincare": "jpg",
  "custom-business-other": "jpg",
  "dental-clinic-care": "jpg",
  "electronics-mobile-shop": "jpg",
  "event-planner-decoration": "jpg",
  "fast-food-takeaway": "jpg",
  "footwear-accessories": "jpg",
  "furniture-home-decor": "jpg",
  "guesthouse-bnb": "jpg",
  "gym-fitness-center": "jpg",
  "hardware-construction": "jpg",
  "home-maintenance": "jpg",
  "hotel-resort": "jpg",
  "jewelry-watch-shop": "jpg",
  "juice-bar-smoothie": "jpg",
  "laundry-dry-cleaning": "jpg",
  "lounge-bar-wine": "jpg",
  "medical-clinic-specialist": "jpg",
  "optical-eyewear-shop": "jpg",
  "pet-care-veterinary": "jpg",
  "pharmacy-medical-supplies": "jpg",
  "phone-laptop-repair": "jpg",
  "photography-videography": "jpg",
  "printing-design-copy": "jpg",
  "restaurant-dining": "jpg",
  "supermarket-grocery": "jpg",
  "tour-travel-agency": "jpg",
  "training-academy-tutoring": "jpg",
  "yoga-pilates-studio": "jpg"
};
const fallbackImagePath = "/images/sectors/sector-fallback.svg";

export const businessDomains: readonly BusinessDomain[] = [
  { id: "food", label: "Food", description: "Restaurants, cafes, bakeries, and catering." },
  { id: "beauty", label: "Beauty", description: "Personal care, health, fitness, and wellness." },
  { id: "retail", label: "Retail", description: "Shops, products, gifts, and essentials." },
  { id: "hospitality", label: "Hospitality", description: "Stays, tours, travel, and transport." },
  { id: "services", label: "Services", description: "Repairs, maintenance, cleaning, and print." },
  { id: "custom", label: "Custom", description: "Events, creative work, learning, and more." },
];

type SectorDefinition = {
  id: BusinessSectorId;
  domain: BusinessDomainId;
  en: string;
  descriptionEn: string;
  keywords: string;
};

const definitions: readonly SectorDefinition[] = [
  { id: "restaurant-dining", domain: "food", en: "Restaurant & Dining", descriptionEn: "Share your menu, dining options, and reservations.", keywords: "restaurant|dining|food|menu|eatery|ምግብ ቤት|ምናሌ" },
  { id: "cafe-coffee-shop", domain: "food", en: "Cafe & Coffee Shop", descriptionEn: "Feature coffee, drinks, snacks, and a cozy menu.", keywords: "cafe|coffee|espresso|tea|snacks|ካፌ|ቡና|ሻይ" },
  { id: "bakery-pastry", domain: "food", en: "Bakery & Pastry", descriptionEn: "Show fresh bread, cakes, pastries, and treats.", keywords: "bakery|bread|cake|pastry|dessert|ዳቦ|ኬክ|ጣፋጭ" },
  { id: "fast-food-takeaway", domain: "food", en: "Fast Food & Takeaway", descriptionEn: "List quick meals, combos, and takeaway choices.", keywords: "fast food|takeaway|takeout|quick meal|burger|ፈጣን ምግብ|ይዘው መሄድ" },
  { id: "juice-bar-smoothie", domain: "food", en: "Juice Bar & Smoothie Shop", descriptionEn: "Present fresh juices, smoothies, and healthy drinks.", keywords: "juice|smoothie|fresh drink|fruit|ጭማቂ|ስሙዚ|ፍራፍሬ" },
  { id: "lounge-bar-wine", domain: "food", en: "Lounge, Bar & Wine/Beverage Spot", descriptionEn: "Feature beverages, light bites, and evening service.", keywords: "lounge|bar|wine|beverage|cocktail|ላውንጅ|ባር|ወይን|መጠጥ" },
  { id: "catering-event-food", domain: "food", en: "Catering & Event Food Service", descriptionEn: "Present catering menus, packages, and event service.", keywords: "catering|event food|banquet|party|ኬተሪንግ|ዝግጅት|ግብዣ" },
  { id: "beauty-salon-spa", domain: "beauty", en: "Beauty Salon & Spa", descriptionEn: "List salon treatments, wellness services, and bookings.", keywords: "beauty|salon|spa|hair|nails|ውበት|ሳሎን|ስፓ" },
  { id: "barbershop-grooming", domain: "beauty", en: "Barbershop & Grooming", descriptionEn: "Show haircuts, grooming services, and appointment times.", keywords: "barber|barbershop|grooming|haircut|shave|ፀጉር ቤት|እንክብካቤ" },
  { id: "gym-fitness-center", domain: "beauty", en: "Gym & Fitness Center", descriptionEn: "Promote memberships, training, and fitness classes.", keywords: "gym|fitness|workout|personal training|ጂም|አካል ብቃት|ስልጠና" },
  { id: "yoga-pilates-studio", domain: "beauty", en: "Yoga, Pilates & Wellness Studio", descriptionEn: "Share class schedules, sessions, and wellness offerings.", keywords: "yoga|pilates|wellness|meditation|ዮጋ|ፒላቲስ|ደህንነት" },
  { id: "dental-clinic-care", domain: "beauty", en: "Dental Clinic & Oral Care", descriptionEn: "Present dental services, specialists, and clinic details.", keywords: "dentist|dental|clinic|oral care|ጥርስ|ክሊኒክ|የአፍ እንክብካቤ" },
  { id: "medical-clinic-specialist", domain: "beauty", en: "Medical Clinic & Specialist Center", descriptionEn: "Share care services, specialists, and patient information.", keywords: "medical|clinic|doctor|specialist|healthcare|ሕክምና|ክሊኒክ|ዶክተር" },
  { id: "pharmacy-medical-supplies", domain: "beauty", en: "Pharmacy & Medical Supplies", descriptionEn: "List pharmacy products, health essentials, and hours.", keywords: "pharmacy|medicine|medical supplies|drugstore|ፋርማሲ|መድኃኒት|የሕክምና እቃ" },
  { id: "optical-eyewear-shop", domain: "beauty", en: "Optical & Eyewear Shop", descriptionEn: "Show eyewear, vision services, and frame options.", keywords: "optical|eyewear|glasses|optician|vision|መነጽር|ኦፕቲክስ|ዓይን" },
  { id: "boutique-clothing-store", domain: "retail", en: "Boutique & Clothing Store", descriptionEn: "Feature clothing, new arrivals, and style collections.", keywords: "boutique|clothing|fashion|apparel|dress|ቡቲክ|ልብስ|ፋሽን" },
  { id: "footwear-accessories", domain: "retail", en: "Footwear & Accessories Shop", descriptionEn: "Present shoes, bags, and everyday accessories.", keywords: "footwear|shoes|accessories|bags|sandals|ጫማ|መለዋወጫ|ቦርሳ" },
  { id: "electronics-mobile-shop", domain: "retail", en: "Electronics, Mobile & Accessories", descriptionEn: "List phones, electronics, accessories, and offers.", keywords: "electronics|mobile|phone|accessories|gadgets|ኤሌክትሮኒክስ|ሞባይል|ስልክ" },
  { id: "supermarket-grocery", domain: "retail", en: "Supermarket, Grocery & Mini-Mart", descriptionEn: "Organize groceries, household goods, and daily deals.", keywords: "supermarket|grocery|mini-mart|market|food shop|ሱፐርማርኬት|ግሮሰሪ|ገበያ" },
  { id: "cosmetics-perfume-skincare", domain: "retail", en: "Cosmetics, Perfume & Skincare Shop", descriptionEn: "Show beauty products, fragrances, and skincare ranges.", keywords: "cosmetics|perfume|skincare|makeup|beauty products|ኮስሜቲክስ|ሽቶ|የቆዳ እንክብካቤ" },
  { id: "furniture-home-decor", domain: "retail", en: "Furniture & Home Decor Store", descriptionEn: "Feature furniture, decor, and home furnishing ideas.", keywords: "furniture|home decor|interior|furnishing|የቤት ዕቃ|ማስዋቢያ|የውስጥ ዲዛይን" },
  { id: "hardware-construction", domain: "retail", en: "Hardware & Construction Materials", descriptionEn: "List tools, building supplies, and project essentials.", keywords: "hardware|construction|building materials|tools|cement|ሃርድዌር|ግንባታ|ቁሳቁስ" },
  { id: "bookstore-stationery-gifts", domain: "retail", en: "Bookstore, Stationery & Gifts", descriptionEn: "Show books, stationery, learning supplies, and gifts.", keywords: "bookstore|books|stationery|gifts|school supplies|መጽሐፍ|የጽሕፈት እቃ|ስጦታ" },
  { id: "jewelry-watch-shop", domain: "retail", en: "Jewelry & Watch Shop", descriptionEn: "Feature jewelry, watches, collections, and repairs.", keywords: "jewelry|jewellery|watch|gold|accessories|ጌጣጌጥ|ሰዓት|ወርቅ" },
  { id: "hotel-resort", domain: "hospitality", en: "Hotel & Resort", descriptionEn: "Present rooms, amenities, dining, and reservations.", keywords: "hotel|resort|accommodation|rooms|booking|ሆቴል|ሪዞርት|ማረፊያ" },
  { id: "guesthouse-bnb", domain: "hospitality", en: "Guesthouse & Bed & Breakfast", descriptionEn: "Share room details, breakfast, and local hospitality.", keywords: "guesthouse|bnb|bed and breakfast|lodging|inn|የእንግዳ ማረፊያ|ቁርስ" },
  { id: "tour-travel-agency", domain: "hospitality", en: "Tour Operator & Travel Agency", descriptionEn: "Promote tours, itineraries, travel packages, and bookings.", keywords: "tour|travel|agency|trip|holiday|ጉብኝት|ጉዞ|ወኪል" },
  { id: "car-rental-shuttle", domain: "hospitality", en: "Car Rental & Shuttle Service", descriptionEn: "List vehicles, rental options, routes, and transfers.", keywords: "car rental|shuttle|transport|transfer|vehicle hire|የመኪና ኪራይ|ማመላለሻ" },
  { id: "auto-service-garage", domain: "services", en: "Auto Service, Garage & Spare Parts", descriptionEn: "Present vehicle repairs, maintenance, and spare parts.", keywords: "auto service|garage|mechanic|spare parts|car repair|መኪና ጥገና|ጋራዥ|መለዋወጫ" },
  { id: "car-wash-detailing", domain: "services", en: "Car Wash & Detailing", descriptionEn: "Show wash packages, detailing, and vehicle care.", keywords: "car wash|detailing|auto care|vehicle cleaning|መኪና ማጠቢያ|ዝርዝር እንክብካቤ" },
  { id: "phone-laptop-repair", domain: "services", en: "Phone & Laptop Repair Center", descriptionEn: "List device repairs, diagnostics, and accessories.", keywords: "phone repair|laptop repair|computer|mobile|electronics|ስልክ ጥገና|ላፕቶፕ|ኮምፒውተር" },
  { id: "home-maintenance", domain: "services", en: "Home Maintenance (Plumbing, Electrical, AC)", descriptionEn: "Offer plumbing, electrical, and air-conditioning help.", keywords: "home maintenance|plumbing|electrician|AC|repair|የቤት ጥገና|ቧንቧ|ኤሌክትሪክ" },
  { id: "cleaning-housekeeping", domain: "services", en: "Cleaning & Housekeeping Service", descriptionEn: "Describe home, office, and housekeeping packages.", keywords: "cleaning|housekeeping|janitorial|home cleaner|ጽዳት|የቤት አያያዝ|ቢሮ" },
  { id: "printing-design-copy", domain: "services", en: "Printing, Design & Copy Center", descriptionEn: "Show print services, graphic design, and copy options.", keywords: "printing|design|copy|photocopy|graphics|ማተሚያ|ዲዛይን|ኮፒ" },
  { id: "event-planner-decoration", domain: "custom", en: "Event Planner, Decoration & Rental", descriptionEn: "Feature event planning, decor, rentals, and packages.", keywords: "event planner|decoration|rental|wedding|party|ዝግጅት|ማስዋቢያ|ኪራይ" },
  { id: "photography-videography", domain: "custom", en: "Photography & Videography Studio", descriptionEn: "Show portfolios, photo sessions, and video packages.", keywords: "photography|videography|photo studio|video|photographer|ፎቶግራፍ|ቪዲዮ|ስቱዲዮ" },
  { id: "training-academy-tutoring", domain: "custom", en: "Training Center, Academy & Tutoring", descriptionEn: "Present courses, tutors, schedules, and enrollment.", keywords: "training|academy|tutoring|course|education|ስልጠና|አካዳሚ|ትምህርት" },
  { id: "laundry-dry-cleaning", domain: "custom", en: "Laundry & Dry Cleaning Service", descriptionEn: "List laundry, pressing, pickup, and delivery options.", keywords: "laundry|dry cleaning|pressing|wash and fold|ልብስ ማጠብ|ደረቅ ማጽጃ" },
  { id: "pet-care-veterinary", domain: "custom", en: "Pet Care & Veterinary Shop", descriptionEn: "Share pet products, veterinary care, and appointments.", keywords: "pet care|veterinary|vet|animal clinic|pet shop|የቤት እንስሳት|እንስሳት ሕክምና" },
  { id: "custom-business-other", domain: "custom", en: "Custom Business / Other", descriptionEn: "Start with a flexible menu tailored to your business.", keywords: "custom|other|small business|independent|ብጁ|ሌላ|ንግድ" },
];

function toBusinessSector(definition: SectorDefinition): BusinessSector {
  const custom = definition.id === "custom-business-other";
  return {
    id: definition.id,
    domainId: definition.domain,
    label: definition.en,
    description: definition.descriptionEn,
    searchKeywords: definition.keywords.split("|").map((keyword) => keyword.trim()),
    presetTitle: definition.en,
    presetCategory: "Menu",
    imagePath: sectorImageMap[definition.id] ? `/images/sectors/${definition.id}.${sectorImageMap[definition.id]}` : fallbackImagePath,
    imageFallbackPath: fallbackImagePath,
    ...(custom ? { isCustom: true } : {}),
  };
}

export const businessSectors: readonly BusinessSector[] = definitions.map(toBusinessSector);
export const customBusinessSector = businessSectors.find((sector) => sector.id === "custom-business-other")!;
export const businessSectorCatalog: readonly BusinessSector[] = businessSectors;
