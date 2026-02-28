import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { sendTransactionNotification } from "@/lib/email";

// GET all transactions
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const userId = searchParams.get("userId");

    const where: any = {};
    if (status) where.status = status;
    if (userId) where.userId = userId;

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        account: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 });
  }
}

// POST approve/reject transaction
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { transactionId, action, note } = await req.json();

    if (!transactionId || !action) {
      return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
    }

    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: { user: true, account: true },
    });

    if (!transaction) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    if (action === "approve") {
      // Update transaction status
      const updated = await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          status: "completed",
          completedAt: new Date(),
          adminNote: note,
        },
      });

      // Update account balance for deposits
      if (transaction.type === "deposit" && transaction.accountId) {
        await prisma.account.update({
          where: { id: transaction.accountId },
          data: {
            balance: { increment: transaction.amount },
          },
        });
      }

      // Create status history
      await prisma.transactionStatusHistory.create({
        data: {
          transactionId,
          status: "completed",
          note: note || "Approved by admin",
          changedBy: session.user.id,
        },
      });

      // Send notification
      await sendTransactionNotification(
        transaction.user.email,
        transaction.type,
        `${transaction.amount} ${transaction.currency}`,
        "completed"
      );

      // Log admin action
      await prisma.adminLog.create({
        data: {
          adminId: session.user.id,
          actionType: "approve_transaction",
          targetUserId: transaction.userId,
          details: { transactionId, amount: transaction.amount, note },
        },
      });

      return NextResponse.json({ success: true, transaction: updated });
    }

    if (action === "reject") {
      const updated = await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          status: "failed",
          adminNote: note,
        },
      });

      await prisma.transactionStatusHistory.create({
        data: {
          transactionId,
          status: "failed",
          note: note || "Rejected by admin",
          changedBy: session.user.id,
        },
      });

      await sendTransactionNotification(
        transaction.user.email,
        transaction.type,
        `${transaction.amount} ${transaction.currency}`,
        "failed"
      );

      await prisma.adminLog.create({
        data: {
          adminId: session.user.id,
          actionType: "reject_transaction",
          targetUserId: transaction.userId,
          details: { transactionId, note },
        },
      });

      return NextResponse.json({ success: true, transaction: updated });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Error processing transaction:", error);
    return NextResponse.json({ error: "Failed to process transaction" }, { status: 500 });
  }
}
