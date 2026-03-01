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

    const users = await prisma.user.findMany({
      orderBy: { created_at: "desc" },
      include: { accounts: true },
    });

    return NextResponse.json(users);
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

    const { userId, amount, currency, action, description } = await req.json();

    if (!userId || !amount || !currency || !action) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const account = await prisma.account.findFirst({
      where: { user_id: userId, currency },
    });

    if (!account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    const updatedAccount = await prisma.account.update({
      where: { id: account.id },
      data: {
        balance: action === "add" ? { increment: amount } : { decrement: amount },
      },
    });

    const transaction = await prisma.transaction.create({
      data: {
        user_id: userId,
        account_id: account.id,
        amount,
        currency,
        transaction_type: action === "add" ? "ADMIN_CREDIT" : "ADMIN_DEBIT",
        status: "completed",
        description: description || `Admin ${action}ed funds`,
        completed_at: new Date(),
      },
      include: { user: true },
    });

    if (transaction.user?.email) {
      await sendTransactionNotification(transaction.user.email, "completed", amount.toString(), currency);
    }

    return NextResponse.json({ account: updatedAccount, transaction });
  } catch (error: any) {
    console.error("User funds update error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
