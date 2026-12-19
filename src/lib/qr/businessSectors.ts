export type BusinessLocaleText = { en: string; am: string };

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
  label: BusinessLocaleText;
  description: BusinessLocaleText;
};

export type BusinessSector = {
  id: BusinessSectorId;
  domainId: BusinessDomainId;
  label: BusinessLocaleText;
  description: BusinessLocaleText;
  searchKeywords: readonly string[];
  presetTitle: BusinessLocaleText;
  presetCategory: BusinessLocaleText;
  imagePath: string;
  imageFallbackPath: string;
  isCustom?: boolean;
};


const sectorImageExtensions: Record<string, string> = {
  "auto-service-garage": ".jpg",
  "bakery-pastry": ".jpg",
  "barbershop-grooming": ".jpg",
  "beauty-salon-spa": ".jpeg",
  "bookstore-stationery-gifts": ".jpg",
  "boutique-clothing-store": ".jpg",
  "cafe-coffee-shop": ".jpg",
  "car-rental-shuttle": ".jpg",
  "car-wash-detailing": ".jpg",
  "catering-event-food": ".jpg",
  "cleaning-housekeeping": ".jpg",
  "cosmetics-perfume-skincare": ".jpg",
  "custom-business-other": ".jpg",
  "dental-clinic-care": ".jpg",
  "electronics-mobile-shop": ".jpg",
  "event-planner-decoration": ".jpg",
  "fast-food-takeaway": ".jpg",
  "footwear-accessories": ".jpg",
  "furniture-home-decor": ".jpg",
  "guesthouse-bnb": ".jpg",
  "gym-fitness-center": ".jpg",
  "hardware-construction": ".jpg",
  "home-maintenance": ".jpg",
  "hotel-resort": ".jpg",
  "jewelry-watch-shop": ".jpg",
  "juice-bar-smoothie": ".jpg",
  "laundry-dry-cleaning": ".jpg",
  "lounge-bar-wine": ".jpg",
  "medical-clinic-specialist": ".jpg",
  "optical-eyewear-shop": ".jpg",
  "pet-care-veterinary": ".jpg",
  "pharmacy-medical-supplies": ".jpg",
  "phone-laptop-repair": ".jpg",
  "photography-videography": ".jpg",
  "printing-design-copy": ".jpg",
  "restaurant-dining": ".jpg",
  "supermarket-grocery": ".jpg",
  "tour-travel-agency": ".jpg",
  "training-academy-tutoring": ".jpg",
  "yoga-pilates-studio": ".jpg",
};

const fallbackImagePath = "/images/sectors/sector-fallback.svg";

export const businessDomains: readonly BusinessDomain[] = [
  { id: "food", label: { en: "Food", am: "ምግብ" }, description: { en: "Restaurants, cafes, bakeries, and catering.", am: "ምግብ ቤቶች፣ ካፌዎች፣ ዳቦ ቤቶች እና ኬተሪንግ።" } },
  { id: "beauty", label: { en: "Beauty", am: "ውበት" }, description: { en: "Personal care, health, fitness, and wellness.", am: "የግል እንክብካቤ፣ ጤና፣ አካል ብቃት እና ደህንነት።" } },
  { id: "retail", label: { en: "Retail", am: "ችርቻሮ" }, description: { en: "Shops, products, gifts, and essentials.", am: "ሱቆች፣ ምርቶች፣ ስጦታዎች እና የዕለት ፍጆታዎች።" } },
  { id: "hospitality", label: { en: "Hospitality", am: "እንግዳ አቀባበል" }, description: { en: "Stays, tours, travel, and transport.", am: "ማረፊያዎች፣ ጉብኝቶች፣ ጉዞ እና ትራንስፖርት።" } },
  { id: "services", label: { en: "Services", am: "አገልግሎቶች" }, description: { en: "Repairs, maintenance, cleaning, and print.", am: "ጥገና፣ የቤት እንክብካቤ፣ ጽዳት እና ማተሚያ።" } },
  { id: "custom", label: { en: "Custom", am: "ብጁ" }, description: { en: "Events, creative work, learning, and more.", am: "ዝግጅቶች፣ የፈጠራ ሥራ፣ ትምህርት እና ሌሎችም።" } },
];

type SectorDefinition = {
  id: BusinessSectorId;
  domain: BusinessDomainId;
  en: string;
  am: string;
  descriptionEn: string;
  descriptionAm: string;
  keywords: string;
};

const definitions: readonly SectorDefinition[] = [
  { id: "restaurant-dining", domain: "food", en: "Restaurant & Dining", am: "ምግብ ቤት እና ምግብ አገልግሎት", descriptionEn: "Share your menu, dining options, and reservations.", descriptionAm: "ምናሌዎን፣ የመመገቢያ አማራጮችን እና ቦታ ማስያዣን ያጋሩ።", keywords: "restaurant|dining|food|menu|eatery|ምግብ ቤት|ምናሌ" },
  { id: "cafe-coffee-shop", domain: "food", en: "Cafe & Coffee Shop", am: "ካፌ እና ቡና ቤት", descriptionEn: "Feature coffee, drinks, snacks, and a cozy menu.", descriptionAm: "ቡና፣ መጠጦች፣ ቀላል ምግቦች እና ምቹ ምናሌ ያቅርቡ።", keywords: "cafe|coffee|espresso|tea|snacks|ካፌ|ቡና|ሻይ" },
  { id: "bakery-pastry", domain: "food", en: "Bakery & Pastry", am: "ዳቦ ቤት እና ጣፋጭ መጋገሪያ", descriptionEn: "Show fresh bread, cakes, pastries, and treats.", descriptionAm: "ትኩስ ዳቦ፣ ኬኮች፣ ፓስታዎች እና ጣፋጮችን ያሳዩ።", keywords: "bakery|bread|cake|pastry|dessert|ዳቦ|ኬክ|ጣፋጭ" },
  { id: "fast-food-takeaway", domain: "food", en: "Fast Food & Takeaway", am: "ፈጣን ምግብ እና ይዘው መሄድ", descriptionEn: "List quick meals, combos, and takeaway choices.", descriptionAm: "ፈጣን ምግቦችን፣ ኮምቦዎችን እና ይዘው የሚሄዱ ምርጫዎችን ዘርዝሩ።", keywords: "fast food|takeaway|takeout|quick meal|burger|ፈጣን ምግብ|ይዘው መሄድ" },
  { id: "juice-bar-smoothie", domain: "food", en: "Juice Bar & Smoothie Shop", am: "ጭማቂ ቤት እና ስሙዚ ሱቅ", descriptionEn: "Present fresh juices, smoothies, and healthy drinks.", descriptionAm: "ትኩስ ጭማቂዎችን፣ ስሙዚዎችን እና ጤናማ መጠጦችን ያቅርቡ።", keywords: "juice|smoothie|fresh drink|fruit|ጭማቂ|ስሙዚ|ፍራፍሬ" },
  { id: "lounge-bar-wine", domain: "food", en: "Lounge, Bar & Wine/Beverage Spot", am: "ላውንጅ፣ ባር እና ወይን ቤት", descriptionEn: "Feature beverages, light bites, and evening service.", descriptionAm: "መጠጦችን፣ ቀላል ምግቦችን እና የማታ አገልግሎትን ያሳዩ።", keywords: "lounge|bar|wine|beverage|cocktail|ላውንጅ|ባር|ወይን|መጠጥ" },
  { id: "catering-event-food", domain: "food", en: "Catering & Event Food Service", am: "ኬተሪንግ እና የዝግጅት ምግብ", descriptionEn: "Present catering menus, packages, and event service.", descriptionAm: "የኬተሪንግ ምናሌዎችን፣ ፓኬጆችን እና የዝግጅት አገልግሎትን ያቅርቡ።", keywords: "catering|event food|banquet|party|ኬተሪንግ|ዝግጅት|ግብዣ" },
  { id: "beauty-salon-spa", domain: "beauty", en: "Beauty Salon & Spa", am: "የውበት ሳሎን እና ስፓ", descriptionEn: "List salon treatments, wellness services, and bookings.", descriptionAm: "የሳሎን ሕክምናዎችን፣ የደህንነት አገልግሎቶችን እና ቀጠሮዎችን ዘርዝሩ።", keywords: "beauty|salon|spa|hair|nails|ውበት|ሳሎን|ስፓ" },
  { id: "barbershop-grooming", domain: "beauty", en: "Barbershop & Grooming", am: "የወንዶች ፀጉር ቤት እና እንክብካቤ", descriptionEn: "Show haircuts, grooming services, and appointment times.", descriptionAm: "የፀጉር ቁርጥራጭ፣ የእንክብካቤ አገልግሎቶችን እና ቀጠሮ ሰዓቶችን ያሳዩ።", keywords: "barber|barbershop|grooming|haircut|shave|ፀጉር ቤት|እንክብካቤ" },
  { id: "gym-fitness-center", domain: "beauty", en: "Gym & Fitness Center", am: "ጂም እና የአካል ብቃት ማዕከል", descriptionEn: "Promote memberships, training, and fitness classes.", descriptionAm: "አባልነትን፣ ስልጠናን እና የአካል ብቃት ክፍሎችን ያስተዋውቁ።", keywords: "gym|fitness|workout|personal training|ጂም|አካል ብቃት|ስልጠና" },
  { id: "yoga-pilates-studio", domain: "beauty", en: "Yoga, Pilates & Wellness Studio", am: "ዮጋ፣ ፒላቲስ እና ደህንነት ስቱዲዮ", descriptionEn: "Share class schedules, sessions, and wellness offerings.", descriptionAm: "የክፍል መርሃ ግብርን፣ ስልጠናዎችን እና የደህንነት አገልግሎቶችን ያጋሩ።", keywords: "yoga|pilates|wellness|meditation|ዮጋ|ፒላቲስ|ደህንነት" },
  { id: "dental-clinic-care", domain: "beauty", en: "Dental Clinic & Oral Care", am: "የጥርስ ክሊኒክ እና የአፍ እንክብካቤ", descriptionEn: "Present dental services, specialists, and clinic details.", descriptionAm: "የጥርስ አገልግሎቶችን፣ ባለሙያዎችን እና የክሊኒክ ዝርዝሮችን ያቅርቡ።", keywords: "dentist|dental|clinic|oral care|ጥርስ|ክሊኒክ|የአፍ እንክብካቤ" },
  { id: "medical-clinic-specialist", domain: "beauty", en: "Medical Clinic & Specialist Center", am: "የሕክምና ክሊኒክ እና ልዩ ማዕከል", descriptionEn: "Share care services, specialists, and patient information.", descriptionAm: "የሕክምና አገልግሎቶችን፣ ስፔሻሊስቶችን እና የታካሚ መረጃን ያጋሩ።", keywords: "medical|clinic|doctor|specialist|healthcare|ሕክምና|ክሊኒክ|ዶክተር" },
  { id: "pharmacy-medical-supplies", domain: "beauty", en: "Pharmacy & Medical Supplies", am: "ፋርማሲ እና የሕክምና እቃዎች", descriptionEn: "List pharmacy products, health essentials, and hours.", descriptionAm: "የፋርማሲ ምርቶችን፣ የጤና አስፈላጊ እቃዎችን እና ሰዓቶችን ዘርዝሩ።", keywords: "pharmacy|medicine|medical supplies|drugstore|ፋርማሲ|መድኃኒት|የሕክምና እቃ" },
  { id: "optical-eyewear-shop", domain: "beauty", en: "Optical & Eyewear Shop", am: "የዓይን መነጽር እና ኦፕቲክስ ሱቅ", descriptionEn: "Show eyewear, vision services, and frame options.", descriptionAm: "መነጽሮችን፣ የዓይን እይታ አገልግሎቶችን እና የፍሬም ምርጫዎችን ያሳዩ።", keywords: "optical|eyewear|glasses|optician|vision|መነጽር|ኦፕቲክስ|ዓይን" },
  { id: "boutique-clothing-store", domain: "retail", en: "Boutique & Clothing Store", am: "ቡቲክ እና የልብስ ሱቅ", descriptionEn: "Feature clothing, new arrivals, and style collections.", descriptionAm: "ልብሶችን፣ አዳዲስ ምርቶችን እና የስታይል ስብስቦችን ያሳዩ።", keywords: "boutique|clothing|fashion|apparel|dress|ቡቲክ|ልብስ|ፋሽን" },
  { id: "footwear-accessories", domain: "retail", en: "Footwear & Accessories Shop", am: "የጫማ እና መለዋወጫ ሱቅ", descriptionEn: "Present shoes, bags, and everyday accessories.", descriptionAm: "ጫማዎችን፣ ቦርሳዎችን እና የዕለት መለዋወጫዎችን ያቅርቡ።", keywords: "footwear|shoes|accessories|bags|sandals|ጫማ|መለዋወጫ|ቦርሳ" },
  { id: "electronics-mobile-shop", domain: "retail", en: "Electronics, Mobile & Accessories", am: "ኤሌክትሮኒክስ፣ ሞባይል እና መለዋወጫ", descriptionEn: "List phones, electronics, accessories, and offers.", descriptionAm: "ስልኮችን፣ ኤሌክትሮኒክስን፣ መለዋወጫዎችን እና ቅናሾችን ዘርዝሩ።", keywords: "electronics|mobile|phone|accessories|gadgets|ኤሌክትሮኒክስ|ሞባይል|ስልክ" },
  { id: "supermarket-grocery", domain: "retail", en: "Supermarket, Grocery & Mini-Mart", am: "ሱፐርማርኬት፣ ግሮሰሪ እና ሚኒ ማርት", descriptionEn: "Organize groceries, household goods, and daily deals.", descriptionAm: "የምግብ ግዢዎችን፣ የቤት እቃዎችን እና የዕለት ቅናሾችን ያደራጁ።", keywords: "supermarket|grocery|mini-mart|market|food shop|ሱፐርማርኬት|ግሮሰሪ|ገበያ" },
  { id: "cosmetics-perfume-skincare", domain: "retail", en: "Cosmetics, Perfume & Skincare Shop", am: "ኮስሜቲክስ፣ ሽቶ እና የቆዳ እንክብካቤ ሱቅ", descriptionEn: "Show beauty products, fragrances, and skincare ranges.", descriptionAm: "የውበት ምርቶችን፣ ሽቶዎችን እና የቆዳ እንክብካቤ ምርቶችን ያሳዩ።", keywords: "cosmetics|perfume|skincare|makeup|beauty products|ኮስሜቲክስ|ሽቶ|የቆዳ እንክብካቤ" },
  { id: "furniture-home-decor", domain: "retail", en: "Furniture & Home Decor Store", am: "የቤት ዕቃ እና ማስዋቢያ ሱቅ", descriptionEn: "Feature furniture, decor, and home furnishing ideas.", descriptionAm: "የቤት ዕቃዎችን፣ ማስዋቢያዎችን እና የቤት ማስተካከያ ሃሳቦችን ያሳዩ።", keywords: "furniture|home decor|interior|furnishing|የቤት ዕቃ|ማስዋቢያ|የውስጥ ዲዛይን" },
  { id: "hardware-construction", domain: "retail", en: "Hardware & Construction Materials", am: "የሃርድዌር እና የግንባታ ቁሳቁስ", descriptionEn: "List tools, building supplies, and project essentials.", descriptionAm: "መሳሪያዎችን፣ የግንባታ አቅርቦቶችን እና ለፕሮጀክት አስፈላጊ እቃዎችን ዘርዝሩ።", keywords: "hardware|construction|building materials|tools|cement|ሃርድዌር|ግንባታ|ቁሳቁስ" },
  { id: "bookstore-stationery-gifts", domain: "retail", en: "Bookstore, Stationery & Gifts", am: "መጽሐፍ መደብር፣ የጽሕፈት እቃ እና ስጦታ", descriptionEn: "Show books, stationery, learning supplies, and gifts.", descriptionAm: "መጽሐፍትን፣ የጽሕፈት እቃዎችን፣ የትምህርት አቅርቦቶችን እና ስጦታዎችን ያሳዩ።", keywords: "bookstore|books|stationery|gifts|school supplies|መጽሐፍ|የጽሕፈት እቃ|ስጦታ" },
  { id: "jewelry-watch-shop", domain: "retail", en: "Jewelry & Watch Shop", am: "ጌጣጌጥ እና የሰዓት ሱቅ", descriptionEn: "Feature jewelry, watches, collections, and repairs.", descriptionAm: "ጌጣጌጦችን፣ ሰዓቶችን፣ ስብስቦችን እና ጥገናን ያሳዩ።", keywords: "jewelry|jewellery|watch|gold|accessories|ጌጣጌጥ|ሰዓት|ወርቅ" },
  { id: "hotel-resort", domain: "hospitality", en: "Hotel & Resort", am: "ሆቴል እና ሪዞርት", descriptionEn: "Present rooms, amenities, dining, and reservations.", descriptionAm: "ክፍሎችን፣ መገልገያዎችን፣ ምግብን እና ቦታ ማስያዣን ያቅርቡ።", keywords: "hotel|resort|accommodation|rooms|booking|ሆቴል|ሪዞርት|ማረፊያ" },
  { id: "guesthouse-bnb", domain: "hospitality", en: "Guesthouse & Bed & Breakfast", am: "የእንግዳ ማረፊያ እና ቁርስ አገልግሎት", descriptionEn: "Share room details, breakfast, and local hospitality.", descriptionAm: "የክፍል ዝርዝሮችን፣ ቁርስን እና የአካባቢ እንግዳ አቀባበልን ያጋሩ።", keywords: "guesthouse|bnb|bed and breakfast|lodging|inn|የእንግዳ ማረፊያ|ቁርስ" },
  { id: "tour-travel-agency", domain: "hospitality", en: "Tour Operator & Travel Agency", am: "የጉብኝት አዘጋጅ እና የጉዞ ወኪል", descriptionEn: "Promote tours, itineraries, travel packages, and bookings.", descriptionAm: "ጉብኝቶችን፣ የጉዞ መርሃ ግብሮችን፣ ፓኬጆችን እና ቦታ ማስያዣን ያስተዋውቁ።", keywords: "tour|travel|agency|trip|holiday|ጉብኝት|ጉዞ|ወኪል" },
  { id: "car-rental-shuttle", domain: "hospitality", en: "Car Rental & Shuttle Service", am: "የመኪና ኪራይ እና የማመላለሻ አገልግሎት", descriptionEn: "List vehicles, rental options, routes, and transfers.", descriptionAm: "ተሽከርካሪዎችን፣ የኪራይ አማራጮችን፣ መስመሮችን እና ዝውውሮችን ዘርዝሩ።", keywords: "car rental|shuttle|transport|transfer|vehicle hire|የመኪና ኪራይ|ማመላለሻ" },
  { id: "auto-service-garage", domain: "services", en: "Auto Service, Garage & Spare Parts", am: "የመኪና አገልግሎት፣ ጋራዥ እና መለዋወጫ", descriptionEn: "Present vehicle repairs, maintenance, and spare parts.", descriptionAm: "የተሽከርካሪ ጥገናን፣ እንክብካቤን እና መለዋወጫዎችን ያቅርቡ።", keywords: "auto service|garage|mechanic|spare parts|car repair|መኪና ጥገና|ጋራዥ|መለዋወጫ" },
  { id: "car-wash-detailing", domain: "services", en: "Car Wash & Detailing", am: "የመኪና ማጠቢያ እና ዝርዝር እንክብካቤ", descriptionEn: "Show wash packages, detailing, and vehicle care.", descriptionAm: "የማጠቢያ ፓኬጆችን፣ ዝርዝር እንክብካቤን እና የመኪና ጥበቃን ያሳዩ።", keywords: "car wash|detailing|auto care|vehicle cleaning|መኪና ማጠቢያ|ዝርዝር እንክብካቤ" },
  { id: "phone-laptop-repair", domain: "services", en: "Phone & Laptop Repair Center", am: "የስልክ እና ላፕቶፕ ጥገና ማዕከል", descriptionEn: "List device repairs, diagnostics, and accessories.", descriptionAm: "የመሳሪያ ጥገናዎችን፣ ምርመራን እና መለዋወጫዎችን ዘርዝሩ።", keywords: "phone repair|laptop repair|computer|mobile|electronics|ስልክ ጥገና|ላፕቶፕ|ኮምፒውተር" },
  { id: "home-maintenance", domain: "services", en: "Home Maintenance (Plumbing, Electrical, AC)", am: "የቤት ጥገና እና እንክብካቤ", descriptionEn: "Offer plumbing, electrical, and air-conditioning help.", descriptionAm: "የቧንቧ፣ የኤሌክትሪክ እና የአየር ማቀዝቀዣ እገዛ ያቅርቡ።", keywords: "home maintenance|plumbing|electrician|AC|repair|የቤት ጥገና|ቧንቧ|ኤሌክትሪክ" },
  { id: "cleaning-housekeeping", domain: "services", en: "Cleaning & Housekeeping Service", am: "የጽዳት እና የቤት አያያዝ አገልግሎት", descriptionEn: "Describe home, office, and housekeeping packages.", descriptionAm: "የቤት፣ የቢሮ እና የቤት አያያዝ ፓኬጆችን ይግለጹ።", keywords: "cleaning|housekeeping|janitorial|home cleaner|ጽዳት|የቤት አያያዝ|ቢሮ" },
  { id: "printing-design-copy", domain: "services", en: "Printing, Design & Copy Center", am: "ማተሚያ፣ ዲዛይን እና ኮፒ ማዕከል", descriptionEn: "Show print services, graphic design, and copy options.", descriptionAm: "የማተሚያ አገልግሎቶችን፣ ግራፊክ ዲዛይንን እና ኮፒ አማራጮችን ያሳዩ።", keywords: "printing|design|copy|photocopy|graphics|ማተሚያ|ዲዛይን|ኮፒ" },
  { id: "event-planner-decoration", domain: "custom", en: "Event Planner, Decoration & Rental", am: "የዝግጅት አዘጋጅ፣ ማስዋቢያ እና ኪራይ", descriptionEn: "Feature event planning, decor, rentals, and packages.", descriptionAm: "የዝግጅት እቅድን፣ ማስዋቢያን፣ ኪራይን እና ፓኬጆችን ያሳዩ።", keywords: "event planner|decoration|rental|wedding|party|ዝግጅት|ማስዋቢያ|ኪራይ" },
  { id: "photography-videography", domain: "custom", en: "Photography & Videography Studio", am: "የፎቶግራፍ እና ቪዲዮ ስቱዲዮ", descriptionEn: "Show portfolios, photo sessions, and video packages.", descriptionAm: "ፖርትፎሊዮዎችን፣ የፎቶ ክፍለ ጊዜዎችን እና የቪዲዮ ፓኬጆችን ያሳዩ።", keywords: "photography|videography|photo studio|video|photographer|ፎቶግራፍ|ቪዲዮ|ስቱዲዮ" },
  { id: "training-academy-tutoring", domain: "custom", en: "Training Center, Academy & Tutoring", am: "የስልጠና ማዕከል፣ አካዳሚ እና ትምህርት", descriptionEn: "Present courses, tutors, schedules, and enrollment.", descriptionAm: "ኮርሶችን፣ አስተማሪዎችን፣ መርሃ ግብሮችን እና ምዝገባን ያቅርቡ።", keywords: "training|academy|tutoring|course|education|ስልጠና|አካዳሚ|ትምህርት" },
  { id: "laundry-dry-cleaning", domain: "custom", en: "Laundry & Dry Cleaning Service", am: "የልብስ ማጠቢያ እና ደረቅ ማጽጃ", descriptionEn: "List laundry, pressing, pickup, and delivery options.", descriptionAm: "የልብስ ማጠብን፣ ብረት መንካትን፣ መውሰድን እና ማድረስን ዘርዝሩ።", keywords: "laundry|dry cleaning|pressing|wash and fold|ልብስ ማጠብ|ደረቅ ማጽጃ" },
  { id: "pet-care-veterinary", domain: "custom", en: "Pet Care & Veterinary Shop", am: "የቤት እንስሳት እንክብካቤ እና የእንስሳት ሕክምና", descriptionEn: "Share pet products, veterinary care, and appointments.", descriptionAm: "የቤት እንስሳት ምርቶችን፣ የእንስሳት ሕክምናን እና ቀጠሮዎችን ያጋሩ።", keywords: "pet care|veterinary|vet|animal clinic|pet shop|የቤት እንስሳት|እንስሳት ሕክምና" },
  { id: "custom-business-other", domain: "custom", en: "Custom Business / Other", am: "ብጁ ንግድ / ሌላ", descriptionEn: "Start with a flexible menu tailored to your business.", descriptionAm: "ከንግድዎ ጋር በሚስማማ ተለዋዋጭ ምናሌ ይጀምሩ።", keywords: "custom|other|small business|independent|ብጁ|ሌላ|ንግድ" },
];

function toBusinessSector(definition: SectorDefinition): BusinessSector {
  const custom = definition.id === "custom-business-other";
  return {
    id: definition.id,
    domainId: definition.domain,
    label: { en: definition.en, am: definition.am },
    description: { en: definition.descriptionEn, am: definition.descriptionAm },
    searchKeywords: definition.keywords.split("|").map((keyword) => keyword.trim()),
    presetTitle: { en: definition.en, am: definition.am },
    presetCategory: { en: "Menu", am: "ምናሌ" },
    imagePath: `/images/sectors/${definition.id}${sectorImageExtensions[definition.id] ?? ".jpg"}`,
    imageFallbackPath: fallbackImagePath,
    ...(custom ? { isCustom: true } : {}),
  };
}

export const businessSectors: readonly BusinessSector[] = definitions.map(toBusinessSector);
export const customBusinessSector = businessSectors.find((sector) => sector.id === "custom-business-other")!;
export const businessSectorCatalog: readonly BusinessSector[] = businessSectors;
