import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { sendAdminReplyNotification } from "@/lib/email";

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !(session.user as any).isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tickets = await prisma.supportMessage.findMany({
      orderBy: { created_at: "desc" },
      include: { user: true },
    });

    return NextResponse.json(tickets);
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

    const { userId, ticketId, message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    let targetUserId = userId;
    let subject = "Re: Support Ticket";

    if (ticketId) {
      const ticket = await prisma.supportMessage.findUnique({
        where: { id: ticketId },
        include: { user: true },
      });
      if (ticket) {
        targetUserId = ticket.user_id;
        subject = `Re: ${ticket.subject}`;
      }
    }

    const reply = await prisma.supportMessage.create({
      data: {
        user_id: targetUserId,
        message,
        is_from_admin: true,
        parent_id: ticketId,
        subject,
      },
      include: { user: true }
    });

    if (reply.user?.email) {
      await sendAdminReplyNotification(reply.user.email, message);
    }

    return NextResponse.json(reply);
  } catch (error: any) {
    console.error("Support reply error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
