import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  const { userId, amount, currency, method } = await req.json();
  if (!userId || !amount) return NextResponse.json({ error: "missing" }, { status: 400 });
  await prisma.transaction.create({
    data: {
      user_id: userId,
      amount,
      currency: currency || "USD",
      transaction_type: "withdrawal",
      status: "pending",
      payment_method: method,
    },
  });
  return NextResponse.json({ ok: true });
}