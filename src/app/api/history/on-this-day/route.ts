import { NextRequest, NextResponse } from "next/server";
import { getOnThisDay } from "@/lib/api/historyService";

export const revalidate = 86400;

export async function GET(req: NextRequest) {
  const month = Number(req.nextUrl.searchParams.get("month"));
  const day = Number(req.nextUrl.searchParams.get("day"));
  if (!Number.isInteger(month) || !Number.isInteger(day) || month < 1 || month > 12 || day < 1 || day > 31) {
    return NextResponse.json({ error: "Invalid month or day" }, { status: 400 });
  }
  const events = await getOnThisDay(month, day);
  return NextResponse.json(
    { month, day, events, fallback: events.length === 0 },
    { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } }
  );
}
