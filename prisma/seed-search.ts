import { PrismaClient, SearchEntry } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

const COUNTRY_MAP: Record<string, string> = {
  US: "United States", GB: "United Kingdom", FR: "France", DE: "Germany",
  JP: "Japan", CN: "China", IN: "India", BR: "Brazil", CA: "Canada",
  AU: "Australia", RU: "Russia", KR: "South Korea", IT: "Italy", ES: "Spain",
  MX: "Mexico", ID: "Indonesia", NL: "Netherlands", SA: "Saudi Arabia",
  AE: "United Arab Emirates", SG: "Singapore", HK: "Hong Kong", TW: "Taiwan",
  TR: "Turkey", ZA: "South Africa", NG: "Nigeria", EG: "Egypt",
  AR: "Argentina", CH: "Switzerland", SE: "Sweden", NO: "Norway",
  DK: "Denmark", FI: "Finland", PL: "Poland", BE: "Belgium", AT: "Austria",
  PT: "Portugal", GR: "Greece", IE: "Ireland", NZ: "New Zealand",
  MY: "Malaysia", PH: "Philippines", TH: "Thailand", VN: "Vietnam",
  PK: "Pakistan", BD: "Bangladesh", IR: "Iran", IQ: "Iraq",
  IL: "Israel", JO: "Jordan", KW: "Kuwait", QA: "Qatar", OM: "Oman",
  BH: "Bahrain", LB: "Lebanon", YE: "Yemen", SY: "Syria",
  KZ: "Kazakhstan", UZ: "Uzbekistan", MN: "Mongolia",
  AM: "Armenia", GE: "Georgia", AZ: "Azerbaijan",
  KE: "Kenya", ET: "Ethiopia", TZ: "Tanzania", UG: "Uganda",
  GH: "Ghana", CI: "Ivory Coast", CM: "Cameroon", AO: "Angola",
  MZ: "Mozambique", ZM: "Zambia", ZW: "Zimbabwe", MG: "Madagascar",
  MA: "Morocco", DZ: "Algeria", TN: "Tunisia", LY: "Libya",
  SD: "Sudan", SO: "Somalia", SN: "Senegal", ML: "Mali",
  CO: "Colombia", PE: "Peru", CL: "Chile", VE: "Venezuela",
  EC: "Ecuador", UY: "Uruguay", BO: "Bolivia", PY: "Paraguay",
  CU: "Cuba", DO: "Dominican Republic", HT: "Haiti", JM: "Jamaica",
  PR: "Puerto Rico", CR: "Costa Rica", GT: "Guatemala",
  HN: "Honduras", SV: "El Salvador", NI: "Nicaragua", PA: "Panama",
  BZ: "Belize", IS: "Iceland", LU: "Luxembourg", CY: "Cyprus",
  MT: "Malta", EE: "Estonia", LV: "Latvia", LT: "Lithuania",
  AL: "Albania", BA: "Bosnia", HR: "Croatia", RS: "Serbia",
  BG: "Bulgaria", RO: "Romania", HU: "Hungary", CZ: "Czech Republic",
  SK: "Slovakia", SI: "Slovenia", UA: "Ukraine", BY: "Belarus",
  MM: "Myanmar", KH: "Cambodia", LA: "Laos", NP: "Nepal",
  LK: "Sri Lanka", MV: "Maldives", AF: "Afghanistan",
  PG: "Papua New Guinea", FJ: "Fiji", SB: "Solomon Islands",
};

async function seed() {
  console.log("Seeding SearchEntry...");
  await prisma.searchEntry.deleteMany();

  const entries: Partial<SearchEntry>[] = [];
  const jsonPath = path.resolve("public/data/cities50k.json");

  // 1. Cities
  if (fs.existsSync(jsonPath)) {
    const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    for (const c of raw) {
      entries.push({
        entityType: "city",
        entityId: c.slug || c.name.toLowerCase().replace(/\s+/g, "-"),
        name: c.name,
        context: COUNTRY_MAP[c.countryCode as string] || c.countryCode || "",
        tags: [c.countryCode || "", c.timezone || "", c.region || ""].filter(Boolean).join(","),
        rank: 1000,
        metadata: JSON.stringify({ slug: c.slug, countryCode: c.countryCode, timezone: c.timezone }),
      });
    }
  }

  // 2. Countries
  try {
    const { countries } = await import("@/data/countries");
    for (const c of countries) {
      entries.push({
        entityType: "country",
        entityId: c.code,
        name: c.name,
        nameLocal: c.nativeName,
        tags: [c.code, c.region, c.subregion].filter(Boolean).join(","),
        rank: 800,
        metadata: JSON.stringify({ code: c.code }),
      });
    }
  } catch {}

  // 3. Timezones
  try {
    const { timezones } = await import("@/data/timezones");
    for (const tz of timezones) {
      entries.push({
        entityType: "timezone",
        entityId: tz.name,
        name: tz.name,
        context: tz.abbreviation,
        tags: [tz.abbreviation, tz.offset].filter(Boolean).join(","),
        rank: 500,
        metadata: JSON.stringify({ id: tz.id }),
      });
    }
  } catch {}

  // 4. Calculators
  const calculators: { name: string; path: string }[] = [
    { name: "Loan Calculator", path: "/calculators/finance" },
    { name: "Tip Calculator", path: "/calculators/finance" },
    { name: "BMI Calculator", path: "/calculators/health" },
    { name: "Percentage Calculator", path: "/calculators/math" },
    { name: "Grade Calculator", path: "/calculators/education" },
    { name: "Age Calculator", path: "/date/age-calculator" },
    { name: "Business Days", path: "/date/business-days" },
    { name: "Duration Calculator", path: "/date/duration-calculator" },
    { name: "Meeting Planner", path: "/time/meeting-planner" },
    { name: "Timezone Converter", path: "/time/timezone-converter" },
    { name: "World Clock", path: "/time/world-clock" },
    { name: "Currency Converter", path: "/converters/currency" },
    { name: "Temperature Converter", path: "/converters/temperature" },
    { name: "Unit Converter", path: "/converters/unit" },
    { name: "Moon Phase", path: "/astronomy/moon-phase" },
    { name: "Sunrise/Sunset", path: "/astronomy/sunrise-sunset" },
    { name: "Eclipse", path: "/astronomy/eclipse" },
  ];
  for (const calc of calculators) {
    entries.push({
      entityType: "calculator",
      entityId: calc.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
      name: calc.name,
      tags: calc.name.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).join(","),
      rank: 300,
      metadata: JSON.stringify({ path: calc.path }),
    });
  }

  // 5. Holidays
  try {
    const { holidays } = await import("@/data/holidays");
    for (const h of holidays) {
      entries.push({
        entityType: "holiday",
        entityId: h.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
        name: h.name,
        context: h.countries.join(","),
        tags: h.type,
        rank: 200,
        metadata: JSON.stringify({ date: h.date }),
      });
    }
  } catch {}

  if (entries.length > 0) {
    const batchSize = 5000;
    for (let i = 0; i < entries.length; i += batchSize) {
      await prisma.searchEntry.createMany({ data: entries.slice(i, i + batchSize) as SearchEntry[] });
    }
  }
  console.log(`Seeded ${entries.length} search entries`);
}

seed()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
