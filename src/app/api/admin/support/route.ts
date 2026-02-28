import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { sendAdminReplyNotification } from "@/lib/email";

// GET all support messages
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "open";

    const messages = await prisma.supportMessage.findMany({
      where: {
        isFromAdmin: false,
        status: status !== "all" ? status : undefined,
      },
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        replies: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                isAdmin: true,
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

// POST reply to message
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { parentId, message, status: newStatus } = await req.json();

    if (!parentId || !message) {
      return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
    }

    const parent = await prisma.supportMessage.findUnique({
      where: { id: parentId },
      include: { user: true },
    });

    if (!parent) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    // Create reply
    const reply = await prisma.supportMessage.create({
      data: {
        userId: session.user.id,
        parentId,
        message,
        isFromAdmin: true,
        status: "resolved",
      },
    });

    // Update parent message status
    await prisma.supportMessage.update({
      where: { id: parentId },
      data: {
        status: newStatus || "resolved",
        adminNotes: message,
      },
    });

    // Send email notification to user
    if (parent.user) {
      await sendAdminReplyNotification(
        parent.user.email,
        parent.subject || "Support Request"
      );
    }

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: session.user.id,
        actionType: "reply_message",
        targetUserId: parent.userId,
        details: { messageId: parentId, replyId: reply.id },
      },
    });

    return NextResponse.json({ success: true, reply });
  } catch (error) {
    console.error("Error replying to message:", error);
    return NextResponse.json({ error: "Failed to send reply" }, { status: 500 });
  }
}

// PUT update message status
export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { messageId, status, priority, adminNotes } = await req.json();

    const updated = await prisma.supportMessage.update({
      where: { id: messageId },
      data: {
        status: status || undefined,
        priority: priority || undefined,
        adminNotes: adminNotes || undefined,
        resolvedAt: status === "resolved" ? new Date() : undefined,
      },
    });

    return NextResponse.json({ success: true, message: updated });
  } catch (error) {
    console.error("Error updating message:", error);
    return NextResponse.json({ error: "Failed to update message" }, { status: 500 });
  }
}
