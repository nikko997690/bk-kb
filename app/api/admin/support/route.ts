import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  const messages = await prisma.supportMessage.findMany({ orderBy: { created_at: 'desc' } });
  return NextResponse.json(messages);
}