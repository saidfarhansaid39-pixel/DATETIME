import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";
import { countries } from "../src/data/countries";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Holidays...");

  const holidaysPath = path.join(process.cwd(), "src/data/holidays-all.json");
  if (!fs.existsSync(holidaysPath)) {
    console.log("holidays-all.json not found, skipping holidays");
    return;
  }

  const holidays = JSON.parse(fs.readFileSync(holidaysPath, "utf-8"));

  for (const h of holidays) {
    // Check if country exists
    const country = countries.find((c) => c.code === h.countryCode);
    if (!country) {
      console.warn(`Country ${h.countryCode} not found in countries.ts, skipping holiday: ${h.name}`);
      continue;
    }

    // Upsert holiday to avoid duplicates based on slug
    await prisma.holiday.upsert({
      where: { slug: h.slug },
      update: {
        name: h.name,
        localName: h.localName,
        description: h.description,
        type: h.type,
        dateFixed: h.dateFixed,
        recurrenceRule: h.recurrenceRule,
        source: h.source,
      },
      create: {
        slug: h.slug,
        name: h.name,
        localName: h.localName,
        description: h.description,
        countryCode: h.countryCode,
        type: h.type,
        dateFixed: h.dateFixed,
        recurrenceRule: h.recurrenceRule,
        source: h.source,
      },
    });
  }

  console.log(`Seeded ${holidays.length} holidays`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
