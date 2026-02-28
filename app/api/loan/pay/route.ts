import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  const { loanId, amount, userId } = await req.json();
  if (!loanId || !amount || !userId) {
    return NextResponse.json({ error: "missing" }, { status: 400 });
  }

  const loan = await prisma.loan.findUnique({ where: { id: loanId } });
  if (!loan) return NextResponse.json({ error: "loan not found" }, { status: 404 });

  // create payment record
  await prisma.loanPayment.create({ data: { loanId, amount } });

  // deduct from user's primary account if exists
  const account = await prisma.account.findFirst({ where: { user_id: userId } });
  if (account) {
    await prisma.transaction.create({
      data: {
        user_id: userId,
        account_id: account.id,
        transaction_type: "LOAN_REPAYMENT",
        amount,
        currency: account.currency,
        status: "completed",
        description: `Loan repayment for ${loanId}`,
        completed_at: new Date(),
      },
    });
    await prisma.account.update({ where: { id: account.id }, data: { balance: { decrement: amount } } });
  }

  return NextResponse.json({ success: true });
}
