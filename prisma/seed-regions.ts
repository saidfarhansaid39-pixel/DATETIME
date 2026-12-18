import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

async function seed() {
  console.log("Seeding Regions...");
  await prisma.region.deleteMany();

  const jsonPath = path.resolve("public/data/cities50k.json");
  if (!fs.existsSync(jsonPath)) {
    console.log("cities50k.json not found, skipping regions");
    return;
  }

  const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  const seen = new Set<string>();
  const regions: { code: string; name: string; countryCode: string }[] = [];

  for (const c of raw) {
    if (!c.region || !c.countryCode) continue;
    const key = `${c.countryCode}:${c.region}`;
    if (seen.has(key)) continue;
    seen.add(key);
    regions.push({
      code: c.region.toLowerCase().replace(/\s+/g, "-"),
      name: c.region,
      countryCode: c.countryCode,
    });
  }

  if (regions.length > 0) {
    await prisma.region.createMany({ data: regions });
  }
  console.log(`Seeded ${regions.length} regions`);
}

seed()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
