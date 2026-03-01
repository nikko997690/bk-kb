import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  const { loanId, reason } = await req.json();
  if (!loanId) return NextResponse.json({ error: "missing" }, { status: 400 });

  const loan = await prisma.loan.update({
    where: { id: loanId },
    data: { status: "REJECTED" }
  });

  const user = await prisma.user.findUnique({ where: { id: loan.userId } });
  if (user) {
    await sendEmail({
      to: user.email,
      subject: "Loan application rejected",
      text: `Your loan application for ${loan.amount} was rejected. Reason: ${reason}`,
    });
  }
  return new Response(null, { status: 200 });
}
