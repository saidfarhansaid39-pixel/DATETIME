import https from "https";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const COUNTRY_CODES = [
  "AF","AL","DZ","AD","AO","AG","AR","AM","AU","AT","AZ","BS","BH","BD","BB","BY",
  "BE","BZ","BJ","BT","BO","BA","BW","BR","BN","BG","BF","BI","KH","CM","CA","CV",
  "CF","TD","CL","CN","CO","KM","CG","CD","CR","HR","CU","CY","CZ","DK","DJ","DM",
  "DO","EC","EG","SV","GQ","ER","EE","SZ","ET","FJ","FI","FR","GA","GM","GE","DE",
  "GH","GR","GD","GT","GN","GW","GY","HT","HN","HU","IS","IN","ID","IR","IQ","IE",
  "IL","IT","CI","JM","JP","JO","KZ","KE","KI","KP","KR","KW","KG","LA","LV","LB",
  "LS","LR","LY","LI","LT","LU","MG","MW","MY","MV","ML","MT","MH","MR","MU","MX",
  "FM","MD","MC","MN","ME","MA","MZ","MM","NA","NR","NP","NL","NZ","NI","NE","NG",
  "MK","NO","OM","PK","PW","PS","PA","PG","PY","PE","PH","PL","PT","QA","RO","RU",
  "RW","KN","LC","VC","WS","SM","ST","SA","SN","RS","SC","SL","SG","SK","SI","SB",
  "SO","ZA","SS","ES","LK","SD","SR","SE","CH","SY","TW","TJ","TZ","TH","TL","TG",
  "TO","TT","TN","TR","TM","TV","UG","UA","AE","GB","US","UY","UZ","VU","VA","VE",
  "VN","YE","ZM","ZW",
];

const TYPE_MAP = {
  "Public": "public",
  "Bank": "bank",
  "School": "school",
  "Authority": "public",
  "Optional": "observance",
};

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { timeout: 15000 }, (res) => {
      let data = "";
      res.on("data", (c) => data += c);
      res.on("end", () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(new Error(`Parse error for ${url}: ${e.message}`)); }
      });
    }).on("error", reject);
  });
}

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function fetchNagerHolidays() {
  console.log("Fetching available countries from Nager.Date...");
  let available;
  try {
    available = await fetchJson("https://date.nager.at/api/v3/AvailableCountries");
  } catch (e) {
    console.log("  Failed to fetch available countries:", e.message);
    return [];
  }

  const countrySet = new Set(COUNTRY_CODES);
  const relevant = available.filter((c) => countrySet.has(c.countryCode));
  console.log(`  ${relevant.length} relevant countries found`);

  const allHolidays = [];
  let fetched = 0;

  for (const country of relevant) {
    const cc = country.countryCode;
    try {
      const holidays = await fetchJson(`https://date.nager.at/api/v3/PublicHolidays/2026/${cc}`);
      for (const h of holidays) {
        const parts = h.date.split("-");
        allHolidays.push({
          slug: slugify(h.name) + "-" + cc.toLowerCase(),
          name: h.name,
          localName: h.localName || undefined,
          countryCode: cc,
          type: TYPE_MAP[h.type] || "public",
          dateFixed: `${parts[1]}-${parts[2]}`,
          source: "nager",
        });
      }
      fetched++;
    } catch (e) {
      console.log(`  Failed to fetch ${cc}: ${e.message}`);
    }
  }

  console.log(`  Fetched ${allHolidays.length} holiday records from ${fetched} countries`);
  return allHolidays;
}

function buildManualHolidays() {
  const manualSource = [
    { date: "2026-01-01", name: "New Year's Day", localName: "New Year's Day", description: "The first day of the Gregorian year.", countries: ["US", "GB", "FR", "DE", "JP", "CN", "IN", "BR", "RU", "MA", "AE", "SG", "AU", "CA", "KR"], type: "public" },
    { date: "2026-01-06", name: "Epiphany", localName: "Epiphany", description: "Christian feast day celebrating the revelation of God incarnate as Jesus Christ.", countries: ["DE", "FR", "IT", "ES"], type: "religious" },
    { date: "2026-01-19", name: "Martin Luther King Jr. Day", localName: "MLK Day", description: "Honors the civil rights leader Martin Luther King Jr.", countries: ["US"], type: "public" },
    { date: "2026-01-26", name: "Republic Day", localName: "Republic Day", description: "Commemorates the adoption of the constitution of India.", countries: ["IN"], type: "public" },
    { date: "2026-01-27", name: "International Holocaust Remembrance Day", localName: "Holocaust Remembrance Day", description: "International day of commemoration in memory of the victims of the Holocaust.", countries: ["IL", "DE"], type: "observance" },
    { date: "2026-02-01", name: "Chinese New Year", localName: "春节", description: "The first day of the Chinese lunar calendar.", countries: ["CN", "SG", "MY"], type: "public" },
    { date: "2026-02-11", name: "National Foundation Day", localName: "建国記念の日", description: "National holiday in Japan celebrating the founding of the nation.", countries: ["JP"], type: "public" },
    { date: "2026-02-14", name: "Valentine's Day", localName: "Valentine's Day", description: "A day celebrating romantic love.", countries: ["US", "GB", "FR", "DE", "AU", "CA"], type: "observance" },
    { date: "2026-02-17", name: "Presidents' Day", localName: "Presidents' Day", description: "Honors George Washington and all US presidents.", countries: ["US"], type: "public" },
    { date: "2026-02-23", name: "Emperor's Birthday", localName: "天皇誕生日", description: "Celebrates the birthday of the Emperor of Japan.", countries: ["JP"], type: "public" },
    { date: "2026-03-08", name: "International Women's Day", localName: "International Women's Day", description: "Celebrates women's rights and achievements.", countries: ["RU", "CN", "FR", "DE"], type: "observance" },
    { date: "2026-03-14", name: "White Day", localName: "White Day", description: "A day when men gift women in return for Valentine's Day.", countries: ["JP", "KR"], type: "observance" },
    { date: "2026-03-17", name: "St. Patrick's Day", localName: "St. Patrick's Day", description: "Irish cultural and religious celebration.", countries: ["IE", "GB", "US", "CA"], type: "observance" },
    { date: "2026-03-20", name: "March Equinox", localName: "Vernal Equinox", description: "Astronomical start of spring in the Northern Hemisphere.", countries: ["JP"], type: "public" },
    { date: "2026-03-29", name: "Easter Sunday", localName: "Easter Sunday", description: "Christian holiday celebrating the resurrection of Jesus.", countries: ["US", "GB", "FR", "DE", "IT", "ES", "CA", "AU"], type: "religious", _movable: "easter" },
    { date: "2026-03-30", name: "Easter Monday", localName: "Easter Monday", description: "The day after Easter Sunday.", countries: ["FR", "DE", "IT", "ES"], type: "public", _movable: "easter:+1" },
    { date: "2026-03-31", name: "César Chávez Day", localName: "César Chávez Day", description: "Honors the labor leader and civil rights activist.", countries: ["US"], type: "observance" },
    { date: "2026-04-01", name: "April Fools' Day", localName: "April Fools' Day", description: "A day for playing practical jokes and hoaxes.", countries: ["US", "GB", "FR", "DE", "AU", "CA"], type: "observance" },
    { date: "2026-04-05", name: "Qingming Festival", localName: "清明节", description: "Chinese tradition of tomb sweeping and honoring ancestors.", countries: ["CN"], type: "public" },
    { date: "2026-04-13", name: "Songkran", localName: "Songkran", description: "Thai New Year water festival.", countries: ["TH"], type: "public" },
    { date: "2026-04-21", name: "Eid al-Fitr", localName: "عيد الفطر", description: "Islamic holiday marking the end of Ramadan.", countries: ["MA", "AE", "SA", "QA", "KW", "BH", "OM", "ID", "MY", "PK", "BD"], type: "religious", _movable: "islamic:10-01" },
    { date: "2026-04-22", name: "Earth Day", localName: "Earth Day", description: "Annual event to support environmental protection.", countries: ["US", "GB", "CA"], type: "observance" },
    { date: "2026-04-25", name: "ANZAC Day", localName: "ANZAC Day", description: "Remembers Australian and New Zealand soldiers.", countries: ["AU", "NZ"], type: "public" },
    { date: "2026-04-27", name: "King's Day", localName: "Koningsdag", description: "Celebrates the Dutch king's birthday.", countries: ["NL"], type: "public" },
    { date: "2026-05-01", name: "Labor Day / May Day", localName: "Labor Day", description: "International workers' day.", countries: ["FR", "DE", "RU", "CN", "BR", "SG", "ZA", "KR"], type: "public" },
    { date: "2026-05-04", name: "Greenery Day", localName: "みどりの日", description: "Japanese national holiday to appreciate nature.", countries: ["JP"], type: "public" },
    { date: "2026-05-05", name: "Children's Day", localName: "こどもの日", description: "Japanese holiday celebrating children.", countries: ["JP", "KR"], type: "public" },
    { date: "2026-05-06", name: "Vesak Day", localName: "Vesak Day", description: "Buddhist celebration of Buddha's birth, enlightenment and death.", countries: ["SG", "TH", "LK", "KH"], type: "religious" },
    { date: "2026-05-08", name: "Victory in Europe Day", localName: "VE Day", description: "Commemorates the end of WWII in Europe.", countries: ["FR", "GB"], type: "public" },
    { date: "2026-05-10", name: "Mother's Day", localName: "Mother's Day", description: "A day honoring mothers.", countries: ["US", "CA", "AU", "NZ", "IN", "JP"], type: "observance" },
    { date: "2026-05-14", name: "Ascension Day", localName: "Ascension Day", description: "Christian holiday commemorating Jesus's ascension.", countries: ["FR", "DE", "NL"], type: "religious", _movable: "easter:+39" },
    { date: "2026-05-25", name: "Memorial Day", localName: "Memorial Day", description: "US federal holiday honoring fallen soldiers.", countries: ["US"], type: "public" },
    { date: "2026-06-01", name: "Children's Day", localName: "Children's Day", description: "International children's day.", countries: ["CN", "RU", "PL"], type: "observance" },
    { date: "2026-06-04", name: "Whit Monday", localName: "Whit Monday", description: "Christian holiday the day after Pentecost.", countries: ["FR", "DE", "NL"], type: "religious", _movable: "easter:+50" },
    { date: "2026-06-06", name: "National Day of Sweden", localName: "Sveriges nationaldag", description: "Swedish national day.", countries: ["SE"], type: "public" },
    { date: "2026-06-10", name: "Portugal Day", localName: "Dia de Portugal", description: "Portuguese national day.", countries: ["PT"], type: "public" },
    { date: "2026-06-12", name: "Independence Day (Philippines)", localName: "Araw ng Kalayaan", description: "Philippine independence from Spain.", countries: ["PH"], type: "public" },
    { date: "2026-06-15", name: "Father's Day", localName: "Father's Day", description: "A day honoring fathers.", countries: ["US", "CA", "GB", "FR", "IN", "JP"], type: "observance" },
    { date: "2026-06-21", name: "June Solstice", localName: "Summer Solstice", description: "Longest day of the year in the Northern Hemisphere.", countries: [], type: "observance" },
    { date: "2026-06-24", name: "St. John's Day", localName: "Festa de São João", description: "Christian feast of St. John the Baptist.", countries: ["BR", "PT"], type: "observance" },
    { date: "2026-06-28", name: "Eid al-Adha", localName: "عيد الأضحى", description: "Islamic festival of sacrifice.", countries: ["MA", "AE", "SA", "QA", "KW", "BH", "OM", "ID", "MY", "PK", "BD", "IN"], type: "religious", _movable: "islamic:12-10" },
    { date: "2026-07-01", name: "Canada Day", localName: "Canada Day", description: "Canadian national day.", countries: ["CA"], type: "public" },
    { date: "2026-07-04", name: "Independence Day (US)", localName: "Fourth of July", description: "American independence from Great Britain.", countries: ["US"], type: "public" },
    { date: "2026-07-05", name: "Eid al-Adha (Day 2)", localName: "عيد الأضحى", description: "Second day of Eid al-Adha.", countries: ["MA", "AE", "SA"], type: "religious", _movable: "islamic:12-10" },
    { date: "2026-07-14", name: "Bastille Day", localName: "Fête Nationale", description: "French national day commemorating the French Revolution.", countries: ["FR"], type: "public" },
    { date: "2026-07-21", name: "National Day of Belgium", localName: "Nationale Feestdag", description: "Belgian national day.", countries: ["BE"], type: "public" },
    { date: "2026-07-30", name: "Throne Day (Morocco)", localName: "عيد العرش", description: "Moroccan national holiday celebrating the throne.", countries: ["MA"], type: "public" },
    { date: "2026-08-01", name: "Swiss National Day", localName: "Bundesfeier", description: "Swiss national day.", countries: ["CH"], type: "public" },
    { date: "2026-08-06", name: "Independence Day (Jamaica)", localName: "Independence Day", description: "Jamaican independence.", countries: ["JM"], type: "public" },
    { date: "2026-08-07", name: "Muharram (Islamic New Year)", localName: "رأس السنة الهجرية", description: "Islamic New Year.", countries: ["MA", "AE", "SA", "QA", "KW", "BH", "OM"], type: "religious", _movable: "islamic:01-01" },
    { date: "2026-08-09", name: "National Day of Singapore", localName: "National Day", description: "Singaporean national day.", countries: ["SG"], type: "public" },
    { date: "2026-08-14", name: "Oued Eddahab Day", localName: "ذكرى استرجاع وادي الذهب", description: "Moroccan holiday.", countries: ["MA"], type: "public" },
    { date: "2026-08-15", name: "Assumption Day", localName: "Assomption", description: "Christian feast of the Assumption of Mary.", countries: ["FR", "IT", "ES", "PT", "BE"], type: "religious" },
    { date: "2026-08-20", name: "Revolution Day (Morocco)", localName: "ثورة الملك والشعب", description: "Moroccan revolution day.", countries: ["MA"], type: "public" },
    { date: "2026-08-21", name: "Youth Day (Morocco)", localName: "عيد الشباب", description: "Moroccan youth day.", countries: ["MA"], type: "public" },
    { date: "2026-08-31", name: "National Day of Malaysia", localName: "Hari Merdeka", description: "Malaysian independence day.", countries: ["MY"], type: "public" },
    { date: "2026-09-01", name: "Constitution Day (Slovakia)", localName: "Deň Ústavy", description: "Slovak constitution day.", countries: ["SK"], type: "public" },
    { date: "2026-09-07", name: "Labor Day (US/CA)", localName: "Labor Day", description: "US and Canadian labor day.", countries: ["US", "CA"], type: "public" },
    { date: "2026-09-15", name: "Milad un-Nabi", localName: "المولد النبوي", description: "Prophet Muhammad's birthday.", countries: ["MA", "AE", "SA", "QA", "KW", "BH", "OM", "ID", "MY", "PK"], type: "religious", _movable: "islamic:03-12" },
    { date: "2026-09-16", name: "Independence Day (Mexico)", localName: "Día de la Independencia", description: "Mexican independence day.", countries: ["MX"], type: "public" },
    { date: "2026-09-18", name: "National Day of Chile", localName: "Fiestas Patrias", description: "Chilean national day.", countries: ["CL"], type: "public" },
    { date: "2026-09-23", name: "September Equinox", localName: "Autumnal Equinox", description: "Astronomical start of autumn in the Northern Hemisphere.", countries: ["JP"], type: "public" },
    { date: "2026-09-23", name: "National Day of Saudi Arabia", localName: "اليوم الوطني", description: "Saudi national day.", countries: ["SA"], type: "public" },
    { date: "2026-10-01", name: "National Day of China", localName: "国庆节", description: "Chinese national day.", countries: ["CN"], type: "public" },
    { date: "2026-10-03", name: "Day of German Unity", localName: "Tag der Deutschen Einheit", description: "German reunification day.", countries: ["DE"], type: "public" },
    { date: "2026-10-05", name: "Republic Day of Portugal", localName: "Implantação da República", description: "Portuguese republic day.", countries: ["PT"], type: "public" },
    { date: "2026-10-09", name: "Hangul Day", localName: "한글날", description: "Korean alphabet day.", countries: ["KR"], type: "public" },
    { date: "2026-10-12", name: "Columbus Day", localName: "Columbus Day", description: "Commemorates Christopher Columbus's landing.", countries: ["US"], type: "public" },
    { date: "2026-10-12", name: "Day of the Race (Spain)", localName: "Día de la Hispanidad", description: "Spanish national day.", countries: ["ES"], type: "public" },
    { date: "2026-10-26", name: "National Day of Austria", localName: "Nationalfeiertag", description: "Austrian national day.", countries: ["AT"], type: "public" },
    { date: "2026-10-28", name: "Independence Day of Czech Republic", localName: "Den vzniku samostatného československého státu", description: "Czech independence.", countries: ["CZ"], type: "public" },
    { date: "2026-10-29", name: "Republic Day of Turkey", localName: "Cumhuriyet Bayramı", description: "Turkish republic day.", countries: ["TR"], type: "public" },
    { date: "2026-10-31", name: "Halloween", localName: "Halloween", description: "A day of costumes and trick-or-treating.", countries: ["US", "GB", "CA", "AU", "IE"], type: "observance" },
    { date: "2026-11-01", name: "All Saints' Day", localName: "Toussaint", description: "Christian feast honoring all saints.", countries: ["FR", "IT", "ES", "PT", "BE", "PL"], type: "religious" },
    { date: "2026-11-02", name: "All Souls' Day", localName: "All Souls' Day", description: "Christian day of prayer for the dead.", countries: ["FR", "IT", "ES"], type: "religious" },
    { date: "2026-11-03", name: "Culture Day (Japan)", localName: "文化の日", description: "Japanese day to promote culture.", countries: ["JP"], type: "public" },
    { date: "2026-11-04", name: "Diwali", localName: "दीपावली", description: "Hindu festival of lights.", countries: ["IN", "SG", "MY", "LK", "NP"], type: "religious" },
    { date: "2026-11-06", name: "Green March Day", localName: "ذكرى المسيرة الخضراء", description: "Moroccan green march.", countries: ["MA"], type: "public" },
    { date: "2026-11-11", name: "Armistice Day", localName: "Armistice Day", description: "Commemorates the end of WWI.", countries: ["FR", "BE", "GB", "AU", "NZ"], type: "public" },
    { date: "2026-11-11", name: "Veterans Day (US)", localName: "Veterans Day", description: "US holiday honoring military veterans.", countries: ["US"], type: "public" },
    { date: "2026-11-15", name: "Republic Day of Brazil", localName: "Proclamação da República", description: "Brazilian republic day.", countries: ["BR"], type: "public" },
    { date: "2026-11-18", name: "Independence Day (Morocco)", localName: "عيد الاستقلال", description: "Moroccan independence day.", countries: ["MA"], type: "public" },
    { date: "2026-11-23", name: "Labor Thanksgiving Day (Japan)", localName: "勤労感謝の日", description: "Japanese holiday for labor and gratitude.", countries: ["JP"], type: "public" },
    { date: "2026-11-26", name: "Thanksgiving Day (US)", localName: "Thanksgiving", description: "American harvest festival.", countries: ["US"], type: "public" },
    { date: "2026-11-27", name: "Day after Thanksgiving", localName: "Black Friday", description: "The day after Thanksgiving.", countries: ["US"], type: "observance" },
    { date: "2026-11-30", name: "St. Andrew's Day", localName: "St. Andrew's Day", description: "Scottish national day.", countries: ["GB"], type: "public" },
    { date: "2026-12-01", name: "Independence Day of Finland", localName: "Itsenäisyyspäivä", description: "Finnish independence day.", countries: ["FI"], type: "public" },
    { date: "2026-12-05", name: "King's Birthday (Thailand)", localName: "วันพ่อแห่งชาติ", description: "Thai king's birthday.", countries: ["TH"], type: "public" },
    { date: "2026-12-06", name: "Independence Day of Finland", localName: "Independence Day", description: "Finnish independence day.", countries: ["FI"], type: "public" },
    { date: "2026-12-06", name: "Constitution Day (Spain)", localName: "Día de la Constitución", description: "Spanish constitution day.", countries: ["ES"], type: "public" },
    { date: "2026-12-08", name: "Immaculate Conception", localName: "Immaculate Conception", description: "Catholic feast of the Virgin Mary.", countries: ["IT", "ES", "PT"], type: "religious" },
    { date: "2026-12-10", name: "Constitution Day (Thailand)", localName: "วันรัฐธรรมนูญ", description: "Thai constitution day.", countries: ["TH"], type: "public" },
    { date: "2026-12-12", name: "Day of the Virgin of Guadalupe", localName: "Día de la Virgen de Guadalupe", description: "Mexican religious holiday.", countries: ["MX"], type: "religious" },
    { date: "2026-12-16", name: "Day of Reconciliation (South Africa)", localName: "Day of Reconciliation", description: "South African reconciliation day.", countries: ["ZA"], type: "public" },
    { date: "2026-12-18", name: "National Day of Qatar", localName: "اليوم الوطني", description: "Qatar national day.", countries: ["QA"], type: "public" },
    { date: "2026-12-21", name: "December Solstice", localName: "Winter Solstice", description: "Shortest day of the year in the Northern Hemisphere.", countries: [], type: "observance" },
    { date: "2026-12-24", name: "Christmas Eve", localName: "Christmas Eve", description: "The day before Christmas.", countries: ["US", "GB", "DE", "FR", "CA", "AU"], type: "observance" },
    { date: "2026-12-25", name: "Christmas Day", localName: "Christmas Day", description: "Christian holiday celebrating the birth of Jesus.", countries: ["US", "GB", "FR", "DE", "JP", "CN", "IN", "BR", "RU", "MA", "SG", "AU", "CA", "KR", "IT", "ES", "PT", "PL", "NL", "BE", "SE", "NO", "FI", "DK", "AT", "CH", "IE", "NZ", "ZA"], type: "public" },
    { date: "2026-12-26", name: "Boxing Day", localName: "Boxing Day", description: "The day after Christmas.", countries: ["GB", "CA", "AU", "NZ"], type: "public" },
    { date: "2026-12-26", name: "Day of Goodwill (South Africa)", localName: "Day of Goodwill", description: "South African holiday.", countries: ["ZA"], type: "public" },
    { date: "2026-12-27", name: "Constitution Day (Switzerland)", localName: "Constitution Day", description: "Swiss constitution day.", countries: ["CH"], type: "observance" },
    { date: "2026-12-31", name: "New Year's Eve", localName: "New Year's Eve", description: "The last day of the Gregorian year.", countries: ["US", "GB", "FR", "DE", "JP", "AU", "CA", "BR", "RU"], type: "observance" },
  ];

  const results = [];
  for (const h of manualSource) {
    for (const cc of h.countries) {
      const parts = h.date.split("-");
      const entry = {
        slug: slugify(h.name) + "-" + cc.toLowerCase(),
        name: h.name,
        localName: h.localName,
        description: h.description,
        countryCode: cc,
        type: h.type,
        source: "manual",
      };
      if (h._movable) {
        entry.recurrenceRule = h._movable;
      } else {
        entry.dateFixed = `${parts[1]}-${parts[2]}`;
      }
      results.push(entry);
    }
  }
  return results;
}

async function main() {
  console.log("=== Fetching Nager.Date holidays ===");
  const nagerHolidays = await fetchNagerHolidays();

  console.log("\n=== Building manual holiday definitions ===");
  const manualHolidays = buildManualHolidays();
  console.log(`  ${manualHolidays.length} manual entries`);

  const combined = [...nagerHolidays, ...manualHolidays];

  const rawPath = path.join(ROOT, "src", "data", "holidays-raw.json");
  const allPath = path.join(ROOT, "src", "data", "holidays-all.json");

  fs.writeFileSync(rawPath, JSON.stringify(nagerHolidays, null, 2));
  fs.writeFileSync(allPath, JSON.stringify(combined, null, 2));

  console.log(`\nWrote ${nagerHolidays.length} raw entries to ${path.relative(ROOT, rawPath)}`);
  console.log(`Wrote ${combined.length} combined entries to ${path.relative(ROOT, allPath)}`);
}

main().catch(console.error);
