import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = url.searchParams.get("userId");
  if (!userId) return NextResponse.json([], { status: 200 });
  const loans = await prisma.loan.findMany({ where: { userId }, include: { payments: true } });
  return NextResponse.json(loans);
}

export async function POST(req: Request) {
  const { userId, amount, purpose, duration } = await req.json();
  if (!userId || !amount) {
    return NextResponse.json({ error: "missing" }, { status: 400 });
  }
  const loan = await prisma.loan.create({
    data: { userId, amount, purpose, duration, status: "APPLIED" },
  });
  // notify admin via email (could send to static admin address)
  await sendEmail({
    to: process.env.SMTP_USER || "",
    subject: "New loan application",
    text: `User ${userId} applied for a loan of ${amount}`,
  });
  return NextResponse.json(loan);
}
