import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { sendTransactionNotification } from "@/lib/email";

// GET all users
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isAdmin: true,
        isVerified: true,
        isFrozen: true,
        createdAt: true,
        lastLogin: true,
        accounts: {
          select: {
            id: true,
            accountType: true,
            balance: true,
            currency: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

// POST add funds to user
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId, accountType, amount, currency } = await req.json();

    if (!userId || !amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    // Find or create account
    let account = await prisma.account.findFirst({
      where: { userId, accountType: accountType || "cash" },
    });

    if (!account) {
      account = await prisma.account.create({
        data: {
          userId,
          accountType: accountType || "cash",
          currency: currency || "USD",
          accountNumber: `KB${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
          balance: 0,
        },
      });
    }

    // Update balance
    const updatedAccount = await prisma.account.update({
      where: { id: account.id },
      data: {
        balance: { increment: amount },
      },
    });

    // Create transaction record
    const transaction = await prisma.transaction.create({
      data: {
        userId,
        accountId: account.id,
        type: "deposit",
        amount,
        currency: currency || "USD",
        status: "completed",
        description: `Admin credit by ${session.user.email}`,
        paymentMethod: "admin_credit",
      },
    });

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: session.user.id,
        actionType: "add_funds",
        targetUserId: userId,
        details: { amount, currency: currency || "USD", accountType: accountType || "cash" },
      },
    });

    // Send email notification
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user) {
      await sendTransactionNotification(
        user.email,
        "Deposit",
        `${amount} ${currency || "USD"}`,
        "completed"
      );
    }

    return NextResponse.json({ success: true, account: updatedAccount, transaction });
  } catch (error) {
    console.error("Error adding funds:", error);
    return NextResponse.json({ error: "Failed to add funds" }, { status: 500 });
  }
}

// PUT remove funds or update user
export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId, action, amount, accountType, currency, isFrozen } = await req.json();

    if (action === "remove_funds") {
      const account = await prisma.account.findFirst({
        where: { userId, accountType: accountType || "cash" },
      });

      if (!account || account.balance < amount) {
        return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
      }

      const updatedAccount = await prisma.account.update({
        where: { id: account.id },
        data: {
          balance: { decrement: amount },
        },
      });

      const transaction = await prisma.transaction.create({
        data: {
          userId,
          accountId: account.id,
          type: "withdrawal",
          amount: -amount,
          currency: currency || "USD",
          status: "completed",
          description: `Admin debit by ${session.user.email}`,
          paymentMethod: "admin_debit",
        },
      });

      await prisma.adminLog.create({
        data: {
          adminId: session.user.id,
          actionType: "remove_funds",
          targetUserId: userId,
          details: { amount, currency: currency || "USD", accountType: accountType || "cash" },
        },
      });

      return NextResponse.json({ success: true, account: updatedAccount, transaction });
    }

    if (action === "freeze_account") {
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { isFrozen: isFrozen !== undefined ? isFrozen : true },
      });

      await prisma.adminLog.create({
        data: {
          adminId: session.user.id,
          actionType: isFrozen ? "unfreeze_account" : "freeze_account",
          targetUserId: userId,
        },
      });

      return NextResponse.json({ success: true, user: updatedUser });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
