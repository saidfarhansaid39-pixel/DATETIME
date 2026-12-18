import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { countries } from "@/data/countries";
import { apiRateLimit } from "@/lib/rate-limit";
import { City } from "@/lib/types";

const JSON_PATH = path.resolve(process.cwd(), "public/data/cities50k.json");

let _cities: City[] | null = null;
const countryMap = new Map(countries.map((c) => [c.code, c.name]));

function loadCities() {
  if (_cities) return _cities;
  const raw = fs.readFileSync(JSON_PATH, "utf8");
  _cities = JSON.parse(raw);
  return _cities;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (!apiRateLimit.check(ip)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const { slug } = await params;
  const cities = loadCities();
  const found = cities?.find((c) => c.slug === slug);
  if (!found) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json({
    name: found.name,
    slug: found.slug,
    countryCode: found.countryCode,
    countryName: countryMap.get(found.countryCode) || found.countryCode,
    region: found.region || "",
    timezone: found.timezone || "UTC",
    lat: found.lat || 0,
    lng: found.lng || 0,
    population: found.population || 0,
    elevation: found.elevation ?? 0,
  }, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
