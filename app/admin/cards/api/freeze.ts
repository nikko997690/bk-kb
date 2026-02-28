import prisma from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const { cardId, freeze } = await req.json();
  await prisma.card.update({ where: { id: cardId }, data: { is_frozen: freeze } });
  return new Response(null, { status: 200 });
}
