import type { City, Country, Timezone } from "./types";
import type { AstronomyData } from "./astronomy";
import type { HolidayData } from "@/data/holidays";

export interface SEOTextBlock {
  heading: string;
  paragraphs: string[];
}

export interface FAQItem {
  question: string;
  answer: string;
}

function latDir(lat: number): string {
  return `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? "N" : "S"}`;
}

function lngDir(lng: number): string {
  return `${Math.abs(lng).toFixed(2)}°${lng >= 0 ? "E" : "W"}`;
}

function fmtOffset(offset: string): string {
  if (!offset) return "+00:00";
  const cleaned = offset.replace(/^UTC/, "");
  if (/^[+-]/.test(cleaned) || cleaned === "00:00") return cleaned;
  return `+${cleaned}`;
}

export function generateAboutSection(
  city: City,
  country: Country | undefined,
  tz: Timezone | undefined,
  astronomy: AstronomyData | undefined
): SEOTextBlock {
  const paragraphs: string[] = [];
  const countryName = country?.name ?? city.countryName;
  const region = city.region ?? country?.subregion ?? "region";

  paragraphs.push(
    `${city.name} is a city in ${countryName}, located in the ${region} region at ${latDir(city.lat)}, ${lngDir(city.lng)}. It has an elevation of ${city.elevation != null ? `${city.elevation}m` : "approximately 0m"} above sea level and follows the ${city.timezone} timezone.`
  );

  if (tz) {
    paragraphs.push(
      `${city.name} observes ${tz.abbreviation} (UTC${fmtOffset(tz.offset)}), ${tz.hasDST ? "and does observe daylight saving time." : "and does not observe daylight saving time."} Today, sunrise in ${city.name} is at ${astronomy?.sunrise || "—"} and sunset at ${astronomy?.sunset || "—"}, providing approximately ${astronomy?.dayLength || "—"} hours of daylight.`
    );
  } else {
    paragraphs.push(
      `${city.name} follows the ${city.timezone} timezone. Today, sunrise is at ${astronomy?.sunrise || "—"} and sunset at ${astronomy?.sunset || "—"}, providing approximately ${astronomy?.dayLength || "—"} hours of daylight.`
    );
  }

  const pop = city.population.toLocaleString();
  const capitalTZ = country?.timezones?.[0];
  if (country && capitalTZ && city.timezone !== capitalTZ) {
    paragraphs.push(
      `With a population of approximately ${pop}, ${city.name} follows ${city.timezone}, which differs from the capital city's ${capitalTZ} timezone.`
    );
  } else {
    paragraphs.push(
      `With a population of approximately ${pop}, ${city.name} follows the ${city.timezone} timezone.`
    );
  }

  paragraphs.push(
    `For accurate and up-to-date information about ${city.name}, including current local time, weather forecasts, sunrise and sunset times, moon phases, holidays, and timezone details, explore the tools and resources on this page.`
  );

  return {
    heading: `About ${city.name}`,
    paragraphs,
  };
}

export function generateFAQs(
  city: City,
  country: Country | undefined,
  tz: Timezone | undefined,
  astronomy: AstronomyData | undefined,
  holidays: HolidayData[]
): FAQItem[] {
  const candidates: FAQItem[] = [];

  const region = city.region ?? country?.subregion;

  if (tz) {
    candidates.push({
      question: `What timezone is ${city.name} in?`,
      answer: `${city.name} is in the ${tz.name} timezone (${tz.abbreviation}, UTC${fmtOffset(tz.offset)}).`,
    });
  }

  candidates.push({
    question: `What is the population of ${city.name}?`,
    answer: `${city.name} has a population of approximately ${city.population.toLocaleString()} people.`,
  });

  if (tz) {
    candidates.push({
      question: `Does ${city.name} observe daylight saving time?`,
      answer: tz.hasDST
        ? `Yes, ${city.name} observes daylight saving time. Clocks are adjusted forward in spring and back in autumn.`
        : `No, ${city.name} does not observe daylight saving time. The time remains consistent year-round.`,
    });
  }

  if (city.elevation != null) {
    candidates.push({
      question: `What is the elevation of ${city.name}?`,
      answer: `${city.name} has an elevation of ${city.elevation}m above sea level.`,
    });
  }

  if (astronomy?.sunrise) {
    candidates.push({
      question: `When does the sun rise in ${city.name} today?`,
      answer: `Today, sunrise in ${city.name} is at ${astronomy.sunrise}.`,
    });
  }

  if (astronomy?.sunset) {
    candidates.push({
      question: `When does the sun set in ${city.name} today?`,
      answer: `Today, sunset in ${city.name} is at ${astronomy.sunset}.`,
    });
  }

  if (tz) {
    candidates.push({
      question: `What is the UTC offset of ${city.name}?`,
      answer: `${city.name} has a UTC offset of UTC${fmtOffset(tz.offset)} (${tz.abbreviation}).`,
    });
  }

  if (country) {
    candidates.push({
      question: `What country is ${city.name} in?`,
      answer: `${city.name} is located in ${country.name}. The capital of ${country.name} is ${country.capital}.`,
    });
  }

  if (astronomy?.dayLength) {
    candidates.push({
      question: `How many hours of daylight does ${city.name} get today?`,
      answer: `Today, ${city.name} receives approximately ${astronomy.dayLength} of daylight.`,
    });
  }

  if (astronomy) {
    candidates.push({
      question: `What phase is the moon in ${city.name} today?`,
      answer: `The moon in ${city.name} is currently in the ${astronomy.moonPhase} phase with ${astronomy.moonIllumination}% illumination.`,
    });
  }

  const cityHolidays = holidays.filter((h) =>
    h.countries.includes(city.countryCode)
  );
  if (cityHolidays.length > 0) {
    const upcoming = cityHolidays.slice(0, 3);
    const formatted = upcoming
      .map((h) => `${h.name} (${h.date})`)
      .join(", ");
    candidates.push({
      question: `What holidays are coming up in ${city.name}?`,
      answer:
        upcoming.length === 1
          ? `An upcoming holiday in ${city.name} is ${formatted}.`
          : `Upcoming holidays in ${city.name} include ${formatted}.`,
    });
  }

  if (region) {
    candidates.push({
      question: `What region is ${city.name} located in?`,
      answer: `${city.name} is located in the ${region} region.`,
    });
  }

  candidates.push({
    question: `What is the weather like in ${city.name}?`,
    answer: `Check the weather page for ${city.name} for current conditions and forecast.`,
  });

  candidates.push({
    question: `What tools are available for ${city.name}?`,
    answer: `For ${city.name}, you can check current local time, weather forecasts, sunrise and sunset times, moon phases and astronomy data, or use the meeting planner and time converter tools.`,
  });

  if (country) {
    const isCapital =
      country.capital.toLowerCase() === city.name.toLowerCase();
    candidates.push({
      question: `Is ${city.name} the capital of ${country.name}?`,
      answer: isCapital
        ? `Yes, ${city.name} is the capital of ${country.name}.`
        : `No, ${city.name} is not the capital of ${country.name}. The capital is ${country.capital}.`,
    });
  }

  const count = Math.min(candidates.length, 7);
  return candidates.slice(0, count);
}

export function generateDescription(
  city: City,
  countryName: string,
  tz: Timezone | undefined
): string {
  const tzSegment = tz
    ? `${tz.name} (${tz.abbreviation}, UTC${fmtOffset(tz.offset)})`
    : city.timezone;
  const pop = city.population.toLocaleString();

  const desc = `Discover ${city.name}, ${countryName} — population ${pop}, timezone ${tzSegment}. Get current local time, weather, sunrise/sunset, moon phases, and holiday information.`;

  if (desc.length <= 160) return desc;
  return desc.slice(0, 157) + "...";
}
