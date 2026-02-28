import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  const { loanId, reason } = await req.json();
  await prisma.loan.update({
    where: { id: loanId },
    data: { status: "REJECTED", }
  });
  return NextResponse.json({ ok: true });
}
