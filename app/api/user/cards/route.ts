import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  const { userId, nickname } = await req.json();
  if (!userId || !nickname) return NextResponse.json({ error: "missing" }, { status: 400 });
  const cardNumber = Array.from({ length: 16 })
    .map(() => Math.floor(Math.random() * 10))
    .join("");
  const masked = "**** **** **** " + cardNumber.slice(-4);
  const card = await prisma.card.create({
    data: {
      userId,
      label: nickname,
      masked,
      network: "VISA",
      expiry: "12/30",
      status: "pending",
    },
  });
  return NextResponse.json(card);
}