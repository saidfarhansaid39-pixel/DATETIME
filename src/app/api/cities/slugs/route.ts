import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { apiRateLimit } from "@/lib/rate-limit";
import { City } from "@/lib/types";

const JSON_PATH = path.resolve(process.cwd(), "public/data/cities50k.json");

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (!apiRateLimit.check(ip)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const raw = fs.readFileSync(JSON_PATH, "utf8");
  const cities = JSON.parse(raw) as City[];
  const slugs = cities.map((c) => c.slug);
  return NextResponse.json({ slugs, total: slugs.length }, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
