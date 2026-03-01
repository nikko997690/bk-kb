import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  const { loanId } = await req.json();
  if (!loanId) return NextResponse.json({ error: "missing" }, { status: 400 });

  const loan = await prisma.loan.update({
    where: { id: loanId },
    data: { status: "APPROVED" }
  });

  const user = await prisma.user.findUnique({ where: { id: loan.userId } });
  if (user) {
    await sendEmail({
      to: user.email,
      subject: "Loan application approved",
      text: `Your loan application for ${loan.amount} was approved.`,
    });

    // Also credit the user account
    const account = await prisma.account.findFirst({ where: { user_id: user.id, currency: "USD" } });
    if (account) {
        await prisma.account.update({
            where: { id: account.id },
            data: { balance: { increment: loan.amount } }
        });
        await prisma.transaction.create({
            data: {
                user_id: user.id,
                account_id: account.id,
                amount: loan.amount,
                currency: "USD",
                transaction_type: "loan_disbursement",
                status: "completed",
                completed_at: new Date()
            }
        });
    }
  }
  return new Response(null, { status: 200 });
}
