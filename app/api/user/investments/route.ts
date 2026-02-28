import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  const { userId, assetId, amount } = await req.json();
  if (!userId || !assetId || !amount) {
    return NextResponse.json({ error: "missing" }, { status: 400 });
  }
  // deduct USD
  const usdAcc = await prisma.account.findFirst({ where: { user_id: userId, currency: "USD" } });
  if (!usdAcc || usdAcc.balance < amount) {
    return NextResponse.json({ error: "insufficient" }, { status: 400 });
  }
  await prisma.account.update({ where: { id: usdAcc.id }, data: { balance: { decrement: amount } } });
  let portfolio = await prisma.portfolio.findFirst({ where: { userId } });
  if (!portfolio) portfolio = await prisma.portfolio.create({ data: { userId } });
  const pos = await prisma.position.findFirst({ where: { portfolioId: portfolio.id, assetId } });
  if (pos) {
    await prisma.position.update({ where: { id: pos.id }, data: { quantity: { increment: amount } } });
  } else {
    await prisma.position.create({ data: { portfolioId: portfolio.id, assetId, quantity: amount } });
  }
  await prisma.transaction.create({
    data: {
      user_id: userId,
      amount,
      currency: "USD",
      transaction_type: "investment",
      status: "completed",
      metadata: { assetId },
    },
  });
  return NextResponse.json({ ok: true });
}