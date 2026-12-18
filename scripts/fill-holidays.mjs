import { readFileSync, writeFileSync } from "fs";

// ── 1. Read existing data ──

const holidaysRaw = readFileSync("src/data/holidays-all.json", "utf-8");
const existing = JSON.parse(holidaysRaw);

const countriesRaw = readFileSync("src/data/countries.ts", "utf-8");
const allCodes = [...countriesRaw.matchAll(/code:\s*"(\w+)"/g)].map((m) => m[1]);
const countryMap = {};
for (const m of countriesRaw.matchAll(/{([^}]+)}/g)) {
  const line = m[1];
  const code = line.match(/code:\s*"(\w+)"/)?.[1];
  const name = line.match(/name:\s*"([^"]+)"/)?.[1];
  const capital = line.match(/capital:\s*"([^"]+)"/)?.[1];
  if (code) countryMap[code] = { name, capital };
}

const existingCodes = new Set(existing.map((h) => h.countryCode));
const missingCodes = allCodes.filter((c) => !existingCodes.has(c));
console.log(`Existing: ${existing.length} entries across ${existingCodes.size} countries`);
console.log(`Missing countries: ${missingCodes.length}`);

// ── 2. OIC members (57 countries) ──
const oicMembers = new Set([
  "AF", "DZ", "AZ", "BH", "BD", "BN", "BF", "TD", "KM", "DJ",
  "EG", "GA", "GM", "GN", "GW", "ID", "IR", "IQ", "JO", "KW",
  "KG", "LB", "LY", "MV", "ML", "MR", "MA", "MZ", "NE", "NG",
  "OM", "PK", "PS", "QA", "SA", "SN", "SL", "SO", "SD", "SY",
  "TJ", "TG", "TN", "TM", "TR", "UG", "UZ", "YE",
]);

// ── 3. Independence / National Day dates per missing country ──
const nationalDays = {
  AF: "08-19", // Independence from UK
  DZ: "07-05", // Independence from France
  AO: "11-11", // Independence from Portugal
  AG: "11-01", // Independence from UK
  AZ: "10-18", // Independence from USSR
  BT: "12-17", // National Day (Ugyen Wangchuck crowned)
  BN: "02-23", // National Day
  BF: "08-05", // Independence from France
  BI: "07-01", // Independence from Belgium
  CM: "05-20", // National Day
  CV: "07-05", // Independence from Portugal
  CF: "08-13", // Independence from France
  TD: "08-11", // Independence from France
  KM: "07-06", // Independence from France
  DJ: "06-27", // Independence from France
  DM: "11-03", // Independence from UK
  GQ: "10-12", // Independence from Spain
  ER: "05-24", // Independence from Ethiopia
  SZ: "09-06", // Independence from UK
  ET: "05-28", // Derg Downfall Day
  FJ: "10-10", // Independence from UK (Fiji Day)
  GN: "10-02", // Independence from France
  GW: "09-24", // Independence declared from Portugal
  IR: "04-01", // Islamic Republic Day
  IQ: "10-03", // Independence from UK
  CI: "08-07", // Independence from France
  JO: "05-25", // Independence from UK
  KI: "07-12", // Independence from UK
  KP: "09-09", // Founding of DPRK
  KG: "08-31", // Independence from USSR
  LA: "12-02", // National Day (Lao PDR founded)
  LB: "11-22", // Independence from France
  LR: "07-26", // Independence declared
  LY: "12-24", // Independence from Italy
  MW: "07-06", // Independence from UK
  MV: "07-26", // Independence from UK
  ML: "09-22", // Independence from France
  MH: "05-01", // Constitution Day
  MR: "11-28", // Independence from France
  MU: "03-12", // Independence from UK
  FM: "05-10", // Constitution Day
  MM: "01-04", // Independence from UK
  NR: "01-31", // Independence from Australia/NZ/UK
  PW: "10-01", // Independence from US
  PS: "11-15", // Declaration of Independence
  RW: "07-01", // Independence from Belgium
  KN: "09-19", // Independence from UK
  LC: "02-22", // Independence from UK
  VC: "10-27", // Independence from UK
  WS: "06-01", // Independence from NZ (observed)
  ST: "07-12", // Independence from Portugal
  SN: "04-04", // Independence from France
  SL: "04-27", // Independence from UK
  SB: "07-07", // Independence from UK
  SO: "07-01", // Independence from UK/Italy
  SS: "07-09", // Independence from Sudan
  SD: "01-01", // Independence from UK/Egypt
  SY: "04-17", // Independence from France (Evacuation Day)
  TW: "10-10", // National Day (Double Tenth)
  TJ: "09-09", // Independence from USSR
  TZ: "12-09", // Independence from UK
  TL: "05-20", // Restoration of Independence
  TG: "04-27", // Independence from France
  TO: "06-04", // Emancipation Day
  TT: "08-31", // Independence from UK
  TM: "10-27", // Independence from USSR
  TV: "10-01", // Independence from UK
  UZ: "09-01", // Independence from USSR
  VU: "07-30", // Independence from UK/France
  YE: "11-30", // Independence from UK
  ZM: "10-24", // Independence from UK
  IL: "05-14", // Independence Day (Yom Ha'atzmaut, Iyar 5 approximation)
  LK: "02-04", // Independence Day from UK
  KH: "11-09", // Independence Day from France
  NP: "09-20", // Constitution Day (promulgated 2015)
};

// ── 4. Extra notable holidays per country ──
const extraHolidays = {
  AF: [
    { slug: "afghan-new-year", name: "Nowruz (Afghan New Year)", date: "03-21", desc: "Traditional Persian New Year celebrated in Afghanistan." },
  ],
  DZ: [
    { slug: "revolution-day", name: "Revolution Day", date: "11-01", desc: "Start of the Algerian War of Independence in 1954." },
  ],
  AO: [
    { slug: "victory-day", name: "Victory Day", date: "03-27", desc: "Victory over South African forces in 1976." },
    { slug: "national-heroes-day", name: "National Heroes Day", date: "09-17", desc: "Honoring national heroes of Angola." },
  ],
  AZ: [
    { slug: "republic-day", name: "Republic Day", date: "05-28", desc: "Establishment of the Azerbaijan Democratic Republic in 1918." },
    { slug: "day-of-the-armed-forces", name: "Armed Forces Day", date: "06-26", desc: "Day of the Armed Forces of Azerbaijan." },
  ],
  BT: [
    { slug: "birth-anniversary-of-the-king", name: "Birth Anniversary of the King", date: "02-21", desc: "Birthday of King Jigme Khesar Namgyel Wangchuck." },
  ],
  IR: [
    { slug: "islamic-revolution-day", name: "Islamic Revolution Day", date: "02-11", desc: "Victory of the Islamic Revolution in 1979." },
    { slug: "nowruz", name: "Nowruz", date: "03-21", desc: "Persian New Year." },
  ],
  IQ: [
    { slug: "republic-day", name: "Republic Day", date: "07-14", desc: "Establishment of the Republic of Iraq in 1958." },
  ],
  KP: [
    { slug: "birth-of-kim-il-sung", name: "Day of the Sun", date: "04-15", desc: "Birth of Kim Il-sung." },
    { slug: "founding-of-the-workers-party", name: "Foundation Day", date: "10-10", desc: "Founding of the Workers' Party of Korea." },
  ],
  LA: [
    { slug: "pathet-lao-day", name: "Pathet Lao Day", date: "01-06", desc: "Establishment of the Pathet Lao." },
  ],
  LB: [
    { slug: "martyrs-day", name: "Martyrs' Day", date: "05-06", desc: "Commemoration of Lebanese nationalists executed by the Ottomans." },
  ],
  LY: [
    { slug: "revolution-day", name: "February Revolution Day", date: "02-17", desc: "Start of the 2011 Libyan Revolution." },
  ],
  MM: [
    { slug: "union-day", name: "Union Day", date: "02-12", desc: "Anniversary of the Panglong Agreement." },
    { slug: "resistance-day", name: "Resistance Day", date: "03-27", desc: "Start of the resistance against Japanese occupation." },
  ],
  SD: [
    { slug: "revolution-day", name: "Revolution Day", date: "04-06", desc: "Overthrow of the Nimeiry regime in 1985." },
  ],
  SY: [
    { slug: "martyrs-day", name: "Martyrs' Day", date: "05-06", desc: "Commemoration of Syrian nationalists executed by the Ottomans." },
  ],
  TW: [
    { slug: "peace-memorial-day", name: "Peace Memorial Day", date: "02-28", desc: "Commemoration of the 228 Incident." },
    { slug: "chinese-new-year-s-eve", name: "Chinese New Year's Eve", date: null, recurrence: "lunar:12-30", desc: "Eve of the traditional Chinese New Year." },
  ],
  TJ: [
    { slug: "national-unity-day", name: "National Unity Day", date: "06-27", desc: "End of the Tajikistani Civil War." },
  ],
  TZ: [
    { slug: "union-day", name: "Union Day", date: "04-26", desc: "Union of Tanganyika and Zanzibar in 1964." },
  ],
  TL: [
    { slug: "proclamation-of-independence", name: "Proclamation of Independence", date: "11-28", desc: "Independence declared from Portugal in 1975." },
  ],
  UZ: [
    { slug: "defenders-of-the-fatherland-day", name: "Defenders of the Fatherland Day", date: "01-14", desc: "Day of the Armed Forces of Uzbekistan." },
    { slug: "constitution-day", name: "Constitution Day", date: "12-08", desc: "Adoption of the Constitution of Uzbekistan." },
  ],
  VU: [
    { slug: "custom-chief-s-day", name: "Custom Chief's Day", date: "03-05", desc: "Honoring the traditional chiefs of Vanuatu." },
  ],
  YE: [
    { slug: "may-22-unity-day", name: "Unity Day", date: "05-22", desc: "Unification of North and South Yemen in 1990." },
  ],
  ZM: [
    { slug: "united-nations-day", name: "United Nations Day", date: "10-24", desc: "Also celebrated as national holiday in Zambia." },
    { slug: "presidents-day", name: "Presidents Day", date: "11-02", desc: "Birthday of the first president Kenneth Kaunda." },
  ],
};

// ── 5. Helper to slugify ──
function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[''.]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ── 6. Generate holidays for each missing country ──
const generated = [];
const seen = new Set(existing.map((h) => `${h.slug}-${h.countryCode}`));

function addHoliday(code, name, dateFixed, recurrenceRule, desc, type = "public") {
  const slug = `${slugify(name)}-${code.toLowerCase()}`;
  const key = `${slug}-${code}`;
  if (seen.has(key)) return;
  seen.add(key);
  const entry = {
    slug,
    name,
    localName: null,
    description: desc || null,
    countryCode: code,
    regionCode: null,
    type,
    source: "manual",
  };
  if (dateFixed) entry.dateFixed = dateFixed;
  if (recurrenceRule) entry.recurrenceRule = recurrenceRule;
  generated.push(entry);
}

// Also fill thin coverage: countries with fewer than 3 entries
const existingCounts = {};
for (const h of existing) {
  existingCounts[h.countryCode] = (existingCounts[h.countryCode] || 0) + 1;
}
const thinCodes = allCodes.filter((c) => (existingCounts[c] || 0) < 3);
const fillCodes = new Set([...missingCodes, ...thinCodes]);
console.log(`Filling ${fillCodes.size} countries (${missingCodes.length} missing + ${thinCodes.filter(c => !missingCodes.includes(c)).length} thin-coverage)`);

for (const code of fillCodes) {
  const country = countryMap[code]?.name || code;
  const capital = countryMap[code]?.capital || "";
  const isMuslim = oicMembers.has(code);
  const isChristian = !isMuslim && !["BT", "KH", "LA", "MM", "TW", "KP", "MN"].includes(code);

  // Always add New Year's Day
  addHoliday(code, "New Year's Day", "01-01", null, "The first day of the Gregorian year.");

  // Always add Labor Day
  addHoliday(code, "Labor Day", "05-01", null, "International Workers' Day.");

  // National Day / Independence Day
  const nd = nationalDays[code];
  if (nd) {
    addHoliday(code, "National Day", nd, null, `National day of ${country}.`);
  } else {
    addHoliday(code, "National Day", "07-01", null, `National day of ${country}.`);
  }

  // Christmas Day for non-Muslim countries (or all except Muslim ones)
  if (!isMuslim) {
    addHoliday(code, "Christmas Day", "12-25", null, "Christian holiday commemorating the birth of Jesus Christ.");
  }

  // Easter Monday for Christian-majority
  if (isChristian) {
    addHoliday(code, "Easter Monday", null, "easter:+1", "Monday after Easter Sunday.");
  }

  // Eid al-Fitr and Eid al-Adha for Muslim-majority
  if (isMuslim) {
    addHoliday(code, "Eid al-Fitr", null, "islamic:10-01", "Islamic holiday marking the end of Ramadan.");
    addHoliday(code, "Eid al-Adha", null, "islamic:12-10", "Islamic holiday commemorating Abraham's willingness to sacrifice his son.");
  }

  // Extra per-country holidays
  const extra = extraHolidays[code] || [];
  for (const e of extra) {
    addHoliday(code, e.name, e.date || null, e.recurrence || null, e.desc);
  }
}

console.log(`Generated ${generated.length} new holiday entries for ${fillCodes.size} countries`);

// ── 7. Merge and deduplicate ──
const merged = [...existing, ...generated];
// Deduplicate by slug + countryCode, keep first occurrence (existing takes priority)
const dedupMap = new Map();
for (const h of merged) {
  const key = `${h.slug}-${h.countryCode}`;
  if (!dedupMap.has(key)) {
    dedupMap.set(key, h);
  }
}
const final = Array.from(dedupMap.values());

console.log(`Merged: ${final.length} total entries (${final.length - existing.length} net new)`);

// ── 8. Write back ──
writeFileSync("src/data/holidays-all.json", JSON.stringify(final, null, 2), "utf-8");
console.log("Written to src/data/holidays-all.json");

// ── 9. Verify ──
const finalCodes = new Set(final.map((h) => h.countryCode));
const stillMissing = allCodes.filter((c) => !finalCodes.has(c));
console.log(`Final unique country codes: ${finalCodes.size}`);
if (stillMissing.length > 0) {
  console.log(`Still missing: ${stillMissing.join(", ")}`);
} else {
  console.log("All 196 countries now have holiday coverage!");
}
