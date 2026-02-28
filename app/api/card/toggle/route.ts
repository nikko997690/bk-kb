import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { cardId } = await req.json();
  const card = await prisma.card.findUnique({ where: { id: cardId } });
  if (!card || card.userId !== session.user.id) return NextResponse.json({ error: "not found" }, { status: 404 });
  await prisma.card.update({ where: { id: cardId }, data: { is_frozen: !card.is_frozen } });
  return NextResponse.json({ ok: true });
}