import { NextRequest, NextResponse } from "next/server";
import { getRatesForBase } from "@/lib/api/exchangeService";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const base = (req.nextUrl.searchParams.get("base") || "USD").toUpperCase();
  const rates = await getRatesForBase(base);
  return NextResponse.json({
    base,
    rates,
    updatedAt: new Date().toISOString(),
  });
}
