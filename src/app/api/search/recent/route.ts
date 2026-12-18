import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("sessionId");
  if (!sessionId) {
    return NextResponse.json({ queries: [] }, { headers: { "Cache-Control": "no-store" } });
  }

  try {
    const session = await prisma.searchSession.findUnique({ where: { sessionId } });
    const queries = session ? JSON.parse(session.queries) : [];
    return NextResponse.json({ queries }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ queries: [] }, { headers: { "Cache-Control": "no-store" } });
  }
}
