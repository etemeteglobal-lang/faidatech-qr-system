import type { SectorId } from "@/lib/profile/sectors";

export type BusinessLocaleText = { en: string; am: string };

export const businessSectorIds = [
  "ARCHITECTURE",
  "ENGINEERING",
  "CONSTRUCTION",
  "BANKING_FINANCE",
  "HEALTHCARE",
  "LEGAL",
  "EDUCATION",
  "TECHNOLOGY",
  "CONSULTING",
  "GOVERNMENT",
  "NONPROFIT",
  "TOURISM_HOSPITALITY",
  "MEDIA_CREATIVE",
  "MARKETING_COMMUNICATIONS",
  "RETAIL_COMMERCE",
  "MANUFACTURING",
  "AGRICULTURE",
  "TRANSPORT_LOGISTICS",
  "ENERGY_UTILITIES",
  "TELECOMMUNICATIONS",
  "PROFESSIONAL_SERVICES",
  "ARTS_CULTURE",
  "SPORTS_FITNESS",
  "BEAUTY_WELLNESS",
  "FOOD_BEVERAGE",
  "SECURITY_SAFETY",
  "SCIENCE_RESEARCH",
  "OTHER",
] as const satisfies readonly SectorId[];

export type BusinessSectorId = (typeof businessSectorIds)[number];
export type BusinessDomainId = "FOOD" | "BEAUTY" | "RETAIL" | "HOSPITALITY" | "SERVICES" | "CUSTOM";

export type BusinessDomain = {
  id: BusinessDomainId;
  label: BusinessLocaleText;
  description: BusinessLocaleText;
};

export type BusinessSector = {
  id: BusinessSectorId;
  domainId: BusinessDomainId | null;
  label: BusinessLocaleText;
  description: BusinessLocaleText;
  searchKeywords: readonly string[];
  presetTitle: BusinessLocaleText;
  presetCategory: BusinessLocaleText;
  imagePath: string | null;
  imageFallbackPath: string;
  isCustom?: boolean;
};

const fallbackImagePath = "/images/sectors/sector-fallback.svg";

export const businessDomains: readonly BusinessDomain[] = [
  { id: "FOOD", label: { en: "Food", am: "ምግብ" }, description: { en: "Restaurants, cafes, catering, and food businesses.", am: "ምግብ ቤቶች፣ ካፌዎች፣ ኬተሪንግ እና የምግብ ንግዶች።" } },
  { id: "BEAUTY", label: { en: "Beauty", am: "ውበት" }, description: { en: "Beauty, wellness, care, and personal services.", am: "ውበት፣ ደህንነት፣ እንክብካቤ እና የግል አገልግሎቶች።" } },
  { id: "RETAIL", label: { en: "Retail", am: "ችርቻሮ" }, description: { en: "Shops, products, makers, and commerce.", am: "ሱቆች፣ ምርቶች፣ አምራቾች እና ንግድ።" } },
  { id: "HOSPITALITY", label: { en: "Hospitality", am: "እንግዳ አቀባበል" }, description: { en: "Hotels, travel, tourism, and visitor experiences.", am: "ሆቴሎች፣ ጉዞ፣ ቱሪዝም እና የጎብኚ ተሞክሮዎች።" } },
  { id: "SERVICES", label: { en: "Services", am: "አገልግሎቶች" }, description: { en: "Professional, public, creative, and specialist services.", am: "ሙያዊ፣ ሕዝባዊ፣ የፈጠራ እና ልዩ አገልግሎቶች።" } },
  { id: "CUSTOM", label: { en: "Custom", am: "ብጁ" }, description: { en: "A flexible starting point for any other business.", am: "ለማንኛውም ሌላ ንግድ ተለዋዋጭ መነሻ።" } },
];

function sector(
  id: BusinessSectorId,
  domainId: BusinessDomainId | null,
  labelEn: string,
  labelAm: string,
  descriptionEn: string,
  descriptionAm: string,
  keywords: string,
  titleEn: string,
  titleAm: string,
  categoryEn: string,
  categoryAm: string,
  isCustom = false,
): BusinessSector {
  return {
    id,
    domainId,
    label: { en: labelEn, am: labelAm },
    description: { en: descriptionEn, am: descriptionAm },
    searchKeywords: keywords.split("|").map((keyword) => keyword.trim()),
    presetTitle: { en: titleEn, am: titleAm },
    presetCategory: { en: categoryEn, am: categoryAm },
    imagePath: `/images/sectors/${id.toLowerCase()}.svg`,
    imageFallbackPath: fallbackImagePath,
    ...(isCustom ? { isCustom: true } : {}),
  };
}

export const businessSectors: readonly BusinessSector[] = [
  sector("ARCHITECTURE", "SERVICES", "Architecture & Design", "ሥነ ሕንፃ እና ዲዛይን", "Plan thoughtful spaces, buildings, and interiors.", "የተሟሉ ቦታዎችን፣ ሕንፃዎችን እና የውስጥ ዲዛይኖችን ያቅዱ።", "architecture|architect|design|interior|ሥነ ሕንፃ|ዲዛይን", "Architecture & Design", "ሥነ ሕንፃ እና ዲዛይን", "Featured services", "ተመራጭ አገልግሎቶች"),
  sector("ENGINEERING", "SERVICES", "Engineering & Infrastructure", "ኢንጂነሪንግ እና መሠረተ ልማት", "Show engineering expertise, projects, and technical services.", "የኢንጂነሪንግ ብቃትን፣ ፕሮጀክቶችን እና ቴክኒካዊ አገልግሎቶችን ያሳዩ።", "engineering|infrastructure|technical|civil|ኢንጂነሪንግ|መሠረተ ልማት", "Engineering Services", "የኢንጂነሪንግ አገልግሎቶች", "Engineering services", "የኢንጂነሪንግ አገልግሎቶች"),
  sector("CONSTRUCTION", "SERVICES", "Construction & Real Estate", "ግንባታ እና ሪል እስቴት", "Present construction work, properties, and project services.", "የግንባታ ሥራዎችን፣ ንብረቶችን እና የፕሮጀክት አገልግሎቶችን ያቅርቡ።", "construction|real estate|building|contractor|ግንባታ|ሪል እስቴት", "Construction & Real Estate", "ግንባታ እና ሪል እስቴት", "Projects & services", "ፕሮጀክቶች እና አገልግሎቶች"),
  sector("ENERGY_UTILITIES", "SERVICES", "Energy & Utilities", "ኃይል እና መገልገያ አገልግሎቶች", "Highlight energy solutions, utilities, and essential services.", "የኃይል መፍትሔዎችን፣ መገልገያዎችን እና አስፈላጊ አገልግሎቶችን ያብራሩ።", "energy|utilities|power|water|ኃይል|መገልገያ", "Energy & Utilities", "ኃይል እና መገልገያ", "Solutions", "መፍትሔዎች"),

  sector("BANKING_FINANCE", "SERVICES", "Banking & Finance", "ባንክ እና ፋይናንስ", "Share financial products, guidance, and trusted services.", "የፋይናንስ ምርቶችን፣ መመሪያን እና የታመኑ አገልግሎቶችን ያጋሩ።", "bank|banking|finance|accounting|ሂሳብ|ፋይናንስ", "Banking & Finance", "ባንክ እና ፋይናንስ", "Financial services", "የፋይናንስ አገልግሎቶች"),
  sector("LEGAL", "SERVICES", "Legal & Compliance", "ሕግ እና ተገዢነት", "Outline legal practices, expertise, and compliance support.", "የሕግ አገልግሎቶችን፣ ብቃትን እና የተገዢነት ድጋፍን ያቅርቡ።", "legal|law|lawyer|compliance|attorney|ሕግ|የሕግ ባለሙያ", "Legal Services", "የሕግ አገልግሎቶች", "Practice areas", "የሙያ መስኮች"),
  sector("CONSULTING", "SERVICES", "Consulting & Advisory", "አማክሮ እና ምክር", "Describe specialist advice, consulting, and business support.", "ልዩ ምክርን፣ አማክሮን እና የንግድ ድጋፍን ይግለጹ።", "consulting|advisory|consultant|strategy|አማክሮ|ምክር", "Consulting & Advisory", "አማክሮ እና ምክር", "Advisory services", "የምክር አገልግሎቶች"),
  sector("PROFESSIONAL_SERVICES", "SERVICES", "Professional Services", "የሙያ አገልግሎቶች", "Showcase specialist services, credentials, and client offerings.", "ልዩ አገልግሎቶችን፣ ብቃቶችን እና ለደንበኞች የሚቀርቡ ሥራዎችን ያሳዩ።", "professional|services|agency|studio|specialist|ሙያ|አገልግሎት", "Professional Services", "የሙያ አገልግሎቶች", "Services", "አገልግሎቶች"),

  sector("HEALTHCARE", "BEAUTY", "Healthcare & Medicine", "ጤና እና ሕክምና", "Present care options, clinics, practitioners, and health services.", "የሕክምና አማራጮችን፣ ክሊኒኮችን፣ ባለሙያዎችን እና የጤና አገልግሎቶችን ያቅርቡ።", "health|healthcare|medical|clinic|medicine|ጤና|ሕክምና|ክሊኒክ", "Healthcare Services", "የጤና አገልግሎቶች", "Care services", "የጤና አገልግሎቶች"),
  sector("EDUCATION", "SERVICES", "Education & Research", "ትምህርት እና ምርምር", "Share learning programs, courses, and research opportunities.", "የትምህርት ፕሮግራሞችን፣ ኮርሶችን እና የምርምር ዕድሎችን ያጋሩ።", "education|school|training|course|learning|ትምህርት|ትምህርት ቤት|ሥልጠና", "Education & Research", "ትምህርት እና ምርምር", "Programs & courses", "ፕሮግራሞች እና ኮርሶች"),
  sector("SCIENCE_RESEARCH", "SERVICES", "Science & Research", "ሳይንስ እና ምርምር", "Feature research capabilities, labs, and scientific services.", "የምርምር ችሎታዎችን፣ ላቦራቶሪዎችን እና ሳይንሳዊ አገልግሎቶችን ያሳዩ።", "science|research|laboratory|lab|innovation|ሳይንስ|ምርምር|ላቦራቶሪ", "Science & Research", "ሳይንስ እና ምርምር", "Research & services", "ምርምር እና አገልግሎቶች"),
  sector("BEAUTY_WELLNESS", "BEAUTY", "Beauty & Wellness", "ውበት እና ደህንነት", "List treatments, wellbeing services, and appointment options.", "የውበት እና ደህንነት አገልግሎቶችን፣ ሕክምናዎችን እና የቀጠሮ አማራጮችን ዘርዝሩ።", "beauty|wellness|spa|salon|therapy|ውበት|ደህንነት|ሳሎን", "Beauty & Wellness", "ውበት እና ደህንነት", "Treatments", "ሕክምናዎች"),

  sector("GOVERNMENT", "SERVICES", "Government & Public Service", "መንግሥት እና የሕዝብ አገልግሎት", "Make public programs, departments, and citizen services easy to find.", "የሕዝብ ፕሮግራሞችን፣ መምሪያዎችን እና የዜጎች አገልግሎቶችን በቀላሉ የሚገኙ ያድርጉ።", "government|public service|municipal|agency|መንግሥት|የሕዝብ አገልግሎት", "Public Services", "የሕዝብ አገልግሎቶች", "Public services", "የሕዝብ አገልግሎቶች"),
  sector("NONPROFIT", "SERVICES", "Nonprofit & Development", "ለትርፍ ያልተቋቋሙ እና ልማት", "Explain community programs, causes, and ways to participate.", "የማኅበረሰብ ፕሮግራሞችን፣ ዓላማዎችን እና የመሳተፊያ መንገዶችን ያብራሩ።", "nonprofit|ngo|development|charity|community|ልማት|ማኅበረሰብ|ድርጅት", "Community Programs", "የማኅበረሰብ ፕሮግራሞች", "Programs", "ፕሮግራሞች"),
  sector("SECURITY_SAFETY", "SERVICES", "Security & Safety", "ደህንነት እና ጥበቃ", "Describe safety, protection, and risk-management services.", "የደህንነት፣ ጥበቃ እና የአደጋ አስተዳደር አገልግሎቶችን ይግለጹ።", "security|safety|protection|risk|guard|ደህንነት|ጥበቃ", "Security Services", "የደህንነት አገልግሎቶች", "Services", "አገልግሎቶች"),
  sector("SPORTS_FITNESS", "BEAUTY", "Sports & Fitness", "ስፖርት እና አካል ብቃት", "Promote sports programs, coaching, and fitness classes.", "የስፖርት ፕሮግራሞችን፣ ስልጠናን እና የአካል ብቃት ክፍሎችን ያስተዋውቁ።", "sports|fitness|gym|coach|training|ስፖርት|አካል ብቃት|ጂም", "Sports & Fitness", "ስፖርት እና አካል ብቃት", "Programs & classes", "ፕሮግራሞች እና ክፍሎች"),

  sector("RETAIL_COMMERCE", "RETAIL", "Retail & Commerce", "ችርቻሮ እና ንግድ", "Show products, offers, and ways to shop or order.", "ምርቶችን፣ ቅናሾችን እና የመግዣ ወይም የማዘዣ መንገዶችን ያሳዩ።", "retail|commerce|shop|store|market|ሱቅ|ችርቻሮ|ንግድ", "Retail & Commerce", "ችርቻሮ እና ንግድ", "Featured products", "ተመራጭ ምርቶች"),
  sector("MANUFACTURING", "RETAIL", "Manufacturing", "ማምረቻ", "Present manufactured products, capabilities, and supply details.", "የተመረቱ ምርቶችን፣ ችሎታዎችን እና የአቅርቦት ዝርዝሮችን ያቅርቡ።", "manufacturing|factory|production|industrial|ማምረቻ|ፋብሪካ|ምርት", "Manufacturing", "ማምረቻ", "Product range", "የምርት ዓይነቶች"),
  sector("AGRICULTURE", "RETAIL", "Agriculture & Agribusiness", "ግብርና እና አግሪቢዝነስ", "Share produce, farm services, and agricultural products.", "የእርሻ ምርቶችን፣ የእርሻ አገልግሎቶችን እና የግብርና ምርቶችን ያጋሩ።", "agriculture|agribusiness|farm|produce|livestock|ግብርና|እርሻ|እንስሳት", "Agriculture & Agribusiness", "ግብርና እና አግሪቢዝነስ", "Produce & products", "የእርሻ ምርቶች"),
  sector("FOOD_BEVERAGE", "FOOD", "Food & Beverage", "ምግብ እና መጠጥ", "Present a clear menu, food products, or catering services.", "ግልጽ ምናሌን፣ የምግብ ምርቶችን ወይም የኬተሪንግ አገልግሎቶችን ያቅርቡ።", "food|beverage|restaurant|cafe|catering|menu|ምግብ|መጠጥ|ምናሌ|ካፌ", "Food & Beverage Menu", "የምግብ እና መጠጥ ምናሌ", "Menu", "ምናሌ"),

  sector("TECHNOLOGY", "SERVICES", "Technology & Software", "ቴክኖሎጂ እና ሶፍትዌር", "Show digital products, software services, and solutions.", "ዲጂታል ምርቶችን፣ የሶፍትዌር አገልግሎቶችን እና መፍትሔዎችን ያሳዩ።", "technology|software|digital|it|app|ቴክኖሎጂ|ሶፍትዌር|ዲጂታል", "Technology & Software", "ቴክኖሎጂ እና ሶፍትዌር", "Solutions", "መፍትሔዎች"),
  sector("TOURISM_HOSPITALITY", "HOSPITALITY", "Tourism & Hospitality", "ቱሪዝም እና እንግዳ አቀባበል", "Promote places, stays, tours, and visitor experiences.", "መዳረሻዎችን፣ ማረፊያዎችን፣ ጉብኝቶችን እና የጎብኚ ተሞክሮዎችን ያስተዋውቁ።", "tourism|hospitality|hotel|travel|tour|ቱሪዝም|ሆቴል|ጉዞ|ጉብኝት", "Tourism & Hospitality", "ቱሪዝም እና እንግዳ አቀባበል", "Experiences & stays", "ተሞክሮዎች እና ማረፊያዎች"),
  sector("MEDIA_CREATIVE", "SERVICES", "Media & Creative", "ሚዲያ እና ፈጠራ", "Present creative work, media production, and portfolio services.", "የፈጠራ ሥራዎችን፣ የሚዲያ ምርትን እና የፖርትፎሊዮ አገልግሎቶችን ያቅርቡ።", "media|creative|design|production|photography|ሚዲያ|ፈጠራ|ዲዛይን", "Media & Creative", "ሚዲያ እና ፈጠራ", "Creative services", "የፈጠራ አገልግሎቶች"),
  sector("MARKETING_COMMUNICATIONS", "SERVICES", "Marketing & Communications", "ግብይት እና ግንኙነት", "Explain campaigns, communication, and brand-growth services.", "ዘመቻዎችን፣ ግንኙነትን እና የብራንድ እድገት አገልግሎቶችን ይግለጹ።", "marketing|communications|advertising|branding|ግብይት|ማስታወቂያ|ብራንድ", "Marketing & Communications", "ግብይት እና ግንኙነት", "Services", "አገልግሎቶች"),
  sector("TRANSPORT_LOGISTICS", "SERVICES", "Transport & Logistics", "ትራንስፖርት እና ሎጂስቲክስ", "Share transport, delivery, and supply-chain services.", "የትራንስፖርት፣ የማድረስ እና የአቅርቦት ሰንሰለት አገልግሎቶችን ያጋሩ።", "transport|logistics|delivery|shipping|freight|ትራንስፖርት|ሎጂስቲክስ|ማድረስ", "Transport & Logistics", "ትራንስፖርት እና ሎጂስቲክስ", "Services", "አገልግሎቶች"),
  sector("TELECOMMUNICATIONS", "SERVICES", "Telecommunications", "ቴሌኮሙኒኬሽን", "Present connectivity, communication, and network services.", "የግንኙነት፣ የመረጃ ልውውጥ እና የኔትወርክ አገልግሎቶችን ያቅርቡ።", "telecommunications|telecom|connectivity|network|mobile|ቴሌኮሙኒኬሽን|ኔትወርክ|ሞባይል", "Telecommunications", "ቴሌኮሙኒኬሽን", "Plans & services", "ዕቅዶች እና አገልግሎቶች"),
  sector("ARTS_CULTURE", "SERVICES", "Arts & Culture", "ጥበብ እና ባህል", "Feature cultural programs, collections, events, and creative offerings.", "የባህል ፕሮግራሞችን፣ ስብስቦችን፣ ዝግጅቶችን እና የፈጠራ ሥራዎችን ያሳዩ።", "arts|culture|museum|gallery|event|ጥበብ|ባህል|ሙዚየም|ጋለሪ", "Arts & Culture", "ጥበብ እና ባህል", "Programs & collections", "ፕሮግራሞች እና ስብስቦች"),
];

export const customBusinessSector = sector(
  "OTHER",
  "CUSTOM",
  "Custom Business / Other",
  "ብጁ ንግድ / ሌላ",
  "Start with a flexible menu and tailor every detail to your business.",
  "በተለዋዋጭ ምናሌ ይጀምሩና ሁሉንም ዝርዝር ከንግድዎ ጋር ያስማሙ።",
  "custom|other|independent|small business|ብጁ|ሌላ|ንግድ",
  "Custom Business / Menu",
  "ብጁ ንግድ / ምናሌ",
  "General",
  "አጠቃላይ",
  true,
);

export const businessSectorCatalog: readonly BusinessSector[] = [...businessSectors, customBusinessSector];
