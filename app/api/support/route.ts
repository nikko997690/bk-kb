import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = url.searchParams.get("userId");
  const where: any = {};
  if (userId) where.user_id = userId;
  const msgs = await prisma.supportMessage.findMany({
    where,
    orderBy: { created_at: "asc" },
  });
  return NextResponse.json(msgs);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { userId, message, isFromAdmin, subject } = body;
  if (!message) return NextResponse.json({ error: "Missing message" }, { status: 400 });
  const msg = await prisma.supportMessage.create({
    data: {
      user_id: userId || null,
      message,
      is_from_admin: !!isFromAdmin,
      subject: subject || "Support Ticket",
    },
  });
  return NextResponse.json(msg);
}
