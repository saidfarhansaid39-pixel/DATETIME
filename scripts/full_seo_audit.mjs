import { getStaticCitySlugs, getCityBySlug } from "../src/lib/cities-server";
import { generateDescription, generateAboutSection, generateFAQs } from "../src/lib/seo-content";
import { countries } from "../src/lib/data";
import { timezones } from "../src/data/timezones";

async function fullAudit() {
  console.log("Starting full SEO audit...");
  const allSlugs = await getStaticCitySlugs();
  const totalCities = allSlugs.length;
  console.log(`Total cities to audit: ${totalCities}`);

  const titles = new Set();
  const descriptions = new Set();
  const aboutTexts = new Set();
  const faqCounts = [];

  // To detect repetitive phrases
  const phraseCounts = {};
  const targetPhrases = [
    "current local time",
    "weather forecasts",
    "sunrise and sunset",
    "moon phases",
    "holiday information",
    "timezone details",
    "observes daylight saving time",
    "does not observe daylight saving time",
    "population of approximately",
  ];

  for (let i = 0; i < totalCities; i++) {
    const slug = allSlugs[i];
    const city = getCityBySlug(slug);
    if (!city) continue;

    const country = countries.find(c => c.code === city.countryCode);
    const countryName = country?.name || city.countryName;
    const cityTimezone = timezones.find(tz => tz.name === city.timezone);

    // 1. Title
    const title = `${city.name}, ${countryName} | UtilityHub`;
    titles.add(title);

    // 2. Description
    const description = generateDescription(city, countryName, cityTimezone);
    descriptions.add(description);

    // 3. About Text
    const about = generateAboutSection(city, country, cityTimezone, {});
    const aboutText = about.paragraphs.join(" ");
    aboutTexts.add(aboutText);

    // 4. FAQs
    const faqs = generateFAQs(city, country, cityTimezone, {}, []);
    faqCounts.push(faqs.length);

    // Phrase counting (on description and aboutText)
    const combinedText = (description + " " + aboutText).toLowerCase();
    for (const phrase of targetPhrases) {
      const count = (combinedText.match(new RegExp(phrase, 'g')) || []).length;
      if (count > 0) {
        phraseCounts[phrase] = (phraseCounts[phrase] || 0) + count;
      }
    }

    if ((i + 1) % 10000 === 0) {
      console.log(`Progress: ${i + 1}/${totalCities} cities processed...`);
    }
  }

  console.log("\n--- SEO Audit Report ---");
  console.log(`Total Cities: ${totalCities}`);
  
  console.log("\n[Titles]");
  console.log(`- Unique: ${titles.size}`);
  console.log(`- Duplication Rate: ${((1 - titles.size / totalCities) * 100).toFixed(2)}%`);

  console.log("\n[Descriptions]");
  console.log(`- Unique: ${descriptions.size}`);
  console.log(`- Duplication Rate: ${((1 - descriptions.size / totalCities) * 100).toFixed(2)}%`);

  console.log("\n[About Text]");
  console.log(`- Unique: ${aboutTexts.size}`);
  console.log(`- Duplication Rate: ${((1 - aboutTexts.size / totalCities) * 100).toFixed(2)}%`);

  console.log("\n[FAQs]");
  console.log(`- Average count: ${(faqCounts.reduce((a, b) => a + b, 0) / faqCounts.length).toFixed(2)}`);
  console.log(`- Min count: ${Math.min(...faqCounts)}`);
  console.log(`- Max count: ${Math.max(...faqCounts)}`);

  console.log("\n[Repetitive Phrase Frequency (Total occurrences across all content)]");
  const sortedPhrases = Object.entries(phraseCounts).sort((a, b) => b[1] - a[1]);
  for (const [phrase, count] of sortedPhrases) {
    console.log(`- "${phrase}": ${count}`);
  }
  console.log("------------------------\n");
}

fullAudit().catch(err => {
  console.error("Audit failed:", err);
  process.exit(1);
});
