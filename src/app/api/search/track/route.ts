import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { sessionId, query } = await req.json();
    if (!sessionId || !query) {
      return NextResponse.json({ error: "sessionId and query required" }, { status: 400 });
    }

    const existing = await prisma.searchSession.findUnique({ where: { sessionId } });

    if (existing) {
      const queries: string[] = JSON.parse(existing.queries);
      const updated = [query, ...queries.filter((q) => q !== query)].slice(0, 20);
      await prisma.searchSession.update({
        where: { sessionId },
        data: { queries: JSON.stringify(updated) },
      });
    } else {
      await prisma.searchSession.create({
        data: { sessionId, queries: JSON.stringify([query]) },
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
