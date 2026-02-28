import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

export async function POST(req: Request) {
  const { id } = await req.json();
  const tx = await prisma.transaction.findUnique({ where: { id } });
  if (!tx) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (tx.status !== "pending") {
    return NextResponse.json({ error: "Not pending" }, { status: 400 });
  }
  // update balance depending on type
  if (tx.transaction_type === "deposit") {
    const acc = await prisma.account.findFirst({
      where: { user_id: tx.user_id, currency: tx.currency },
    });
    if (acc) {
      await prisma.account.update({
        where: { id: acc.id },
        data: { balance: { increment: tx.amount as any } },
      });
    } else {
      await prisma.account.create({
        data: {
          user_id: tx.user_id,
          currency: tx.currency,
          account_type: tx.currency.toLowerCase(),
          balance: tx.amount as any,
          account_number: crypto.randomUUID(),
        },
      });
    }
  }
  if (tx.transaction_type === "withdrawal") {
    // for withdrawal approve: subtract balance
    const acc = await prisma.account.findFirst({
      where: { user_id: tx.user_id, currency: tx.currency },
    });
    if (acc) {
      await prisma.account.update({
        where: { id: acc.id },
        data: { balance: { decrement: tx.amount as any } },
      });
    }
  }
  await prisma.transaction.update({
    where: { id },
    data: { status: "completed", completed_at: new Date() },
  });
  const user = await prisma.user.findUnique({ where: { id: tx.user_id } });
  if (user) {
    await sendEmail({
      to: user.email,
      subject: "Transaction approved",
      text: `Your transaction of ${tx.amount} ${tx.currency} has been approved.`,
    });
  }
  return NextResponse.json({ ok: true });
}
