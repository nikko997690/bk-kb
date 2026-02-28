import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

export async function POST(req: Request) {
  const { id, reason } = await req.json();
  const tx = await prisma.transaction.findUnique({ where: { id } });
  if (!tx) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (tx.status !== "pending") {
    return NextResponse.json({ error: "Not pending" }, { status: 400 });
  }
  await prisma.transaction.update({
    where: { id },
    data: { status: "failed", metadata: { reason } },
  });
  const user = await prisma.user.findUnique({ where: { id: tx.user_id } });
  if (user) {
    await sendEmail({
      to: user.email,
      subject: "Transaction rejected",
      text: `Your transaction of ${tx.amount} ${tx.currency} was rejected. Reason: ${reason}`,
    });
  }
  return NextResponse.json({ ok: true });
}
