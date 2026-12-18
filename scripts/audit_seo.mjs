import { getStaticCitySlugs } from "../src/lib/cities-server";
import { getCityBySlug } from "../src/lib/cities-server";
import { generateDescription, generateAboutSection, generateFAQs } from "../src/lib/seo-content";
import { countries } from "../src/lib/data";
import { timezones } from "../src/data/timezones";

async function audit() {
  const allSlugs = await getStaticCitySlugs();
  console.log(`Total cities: ${allSlugs.length}`);

  // Shuffle and pick 20
  const shuffled = allSlugs.sort(() => 0.5 - Math.random());
  const sample = shuffled.slice(0, 20);

  const results = [];

  for (const slug of sample) {
    const city = getCityBySlug(slug);
    if (!city) continue;

    const country = countries.find(c => c.code === city.countryCode);
    const countryName = country?.name || city.countryName;
    const cityTimezone = timezones.find(tz => tz.name === city.timezone);

    const title = `${city.name}, ${countryName} | UtilityHub`;
    const description = generateDescription(city, countryName, cityTimezone);
    const about = generateAboutSection(city, country, cityTimezone, {});
    const faqs = generateFAQs(city, country, cityTimezone, {}, []);

    results.push({
      slug,
      name: city.name,
      title,
      description,
      aboutText: about.paragraphs.join(" "),
      faqCount: faqs.length,
      faqSample: faqs.slice(0, 2).map(f => f.question).join(" | ")
    });
  }

  console.log(JSON.stringify(results, null, 2));
}

audit();
