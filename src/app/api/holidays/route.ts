import { NextRequest, NextResponse } from "next/server";
import { getHolidaysForCountry } from "@/lib/api/holidayService";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const country = req.nextUrl.searchParams.get("country");
  const yearStr = req.nextUrl.searchParams.get("year");
  if (!country) return NextResponse.json({ error: "Missing country param" }, { status: 400 });

  const year = yearStr ? parseInt(yearStr, 10) : new Date().getFullYear();
  const data = await getHolidaysForCountry(country.toUpperCase(), year);
  return NextResponse.json({ country, year, holidays: data });
}
