import { NextRequest, NextResponse } from "next/server";
import { getTimezoneInfo } from "@/lib/api/timezoneService";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const tz = req.nextUrl.searchParams.get("tz");
  if (!tz) return NextResponse.json({ error: "Missing tz param" }, { status: 400 });

  const data = await getTimezoneInfo(tz);
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(data);
}
