import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { sendTransactionNotification } from "@/lib/email";

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !(session.user as any).isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const transactions = await prisma.transaction.findMany({
      orderBy: { created_at: "desc" },
      include: { user: true },
    });

    return NextResponse.json(transactions);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !(session.user as any).isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { transactionId, status, note } = await req.json();

    if (!transactionId || !status) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const transaction = await prisma.transaction.update({
      where: { id: transactionId },
      data: {
        status,
        completed_at: status === "completed" ? new Date() : undefined,
      },
      include: { user: true },
    });

    await prisma.transactionStatusHistory.create({
      data: {
        transaction_id: transactionId,
        status,
        changed_by_id: (session.user as any).id,
        note,
      },
    });

    if (transaction.user?.email) {
      await sendTransactionNotification(transaction.user.email, status, transaction.amount.toString(), transaction.currency);
    }

    return NextResponse.json(transaction);
  } catch (error: any) {
    console.error("Transaction update error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
