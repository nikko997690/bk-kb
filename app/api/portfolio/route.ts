import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = url.searchParams.get("userId");
  if (!userId) return NextResponse.json([], { status: 200 });
  const portfolio = await prisma.portfolio.findFirst({ where: { userId }, include: { positions: true } });
  if (!portfolio) return NextResponse.json(null);
  // enrich positions with asset info
  const results = [];
  for (const pos of portfolio.positions) {
    const asset = await prisma.asset.findUnique({ where: { id: pos.assetId } });
    results.push({ ...pos, asset });
  }
  return NextResponse.json(results);
}