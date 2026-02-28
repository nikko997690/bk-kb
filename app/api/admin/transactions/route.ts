import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  const txs = await prisma.transaction.findMany({ orderBy: { created_at: 'desc' } });
  return NextResponse.json(txs);
}