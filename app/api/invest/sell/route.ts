import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  const { userId, assetId, quantity } = await req.json();
  if (!userId || !assetId || !quantity) {
    return NextResponse.json({ error: "missing" }, { status: 400 });
  }

  // find portfolio
  let portfolio = await prisma.portfolio.findFirst({ where: { userId } });
  if (!portfolio) return NextResponse.json({ error: "no portfolio" }, { status: 400 });

  const position = await prisma.position.findFirst({
    where: { portfolioId: portfolio.id, assetId }
  });
  if (!position) return NextResponse.json({ error: "no position" }, { status: 400 });

  const sellQty = parseFloat(quantity);
  const currentQty = parseFloat(position.quantity.toString());

  if (sellQty > currentQty) {
    return NextResponse.json({ error: "insufficient" }, { status: 400 });
  }

  const newQty = currentQty - sellQty;
  if (newQty <= 0) {
    await prisma.position.delete({ where: { id: position.id } });
  } else {
    await prisma.position.update({
      where: { id: position.id },
      data: { quantity: newQty }
    });
  }

  // credit user account with USD equivalent using fake price
  let price = 1;
  if (assetId === "bitcoin") price = 50000;
  else if (assetId === "ethereum") price = 3000;
  const usdValue = sellQty * price;

  const account = await prisma.account.findFirst({ where: { user_id: userId, currency: "USD" } });
  if (account) {
    await prisma.transaction.create({
      data: {
        user_id: userId,
        account_id: account.id,
        transaction_type: "ADMIN_CREDIT",
        amount: usdValue,
        currency: account.currency,
        status: "completed",
        description: `Sold ${sellQty} ${assetId}`,
        completed_at: new Date(),
      },
    });
    await prisma.account.update({
      where: { id: account.id },
      data: { balance: { increment: usdValue } }
    });
  }

  return NextResponse.json({ success: true });
}
