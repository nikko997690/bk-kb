import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  const { loanId } = await req.json();
  if (!loanId) return NextResponse.json({ error: "missing" }, { status: 400 });

  const loan = await prisma.loan.update({ where: { id: loanId }, data: { status: "DISBURSED" } });
  // notify user
  const user = await prisma.user.findUnique({ where: { id: loan.userId } });
  if (user) {
    await sendEmail({
      to: user.email,
      subject: "Loan approved and disbursed",
      text: `Your loan of ${loan.amount} has been approved and funds have been added to your account.`,
    });
  }

  // create a transaction to credit user's main account
  const account = await prisma.account.findFirst({ where: { user_id: loan.userId } });
  if (account) {
    await prisma.transaction.create({
      data: {
        user_id: loan.userId,
        account_id: account.id,
        transaction_type: "LOAN_DISBURSEMENT",
        amount: loan.amount,
        currency: account.currency,
        status: "completed",
        description: `Loan approved (id: ${loan.id})`,
        completed_at: new Date(),
      },
    });
    await prisma.account.update({ where: { id: account.id }, data: { balance: { increment: loan.amount } } });
  }

  return new Response(null, { status: 200 });
}
