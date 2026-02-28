import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  const { userId, amount, to } = await req.json();
  if (!userId || !amount || !to)
    return NextResponse.json({ error: "missing" }, { status: 400 });
  await prisma.transaction.create({
    data: {
      user_id: userId,
      amount,
      currency: "USD",
      transaction_type: "transfer",
      status: "pending",
      recipient_info: { to },
    },
  });
  return NextResponse.json({ ok: true });
}