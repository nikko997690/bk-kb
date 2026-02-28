import prisma from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const { cardId } = await req.json();
  await prisma.card.update({ where: { id: cardId }, data: { status: "approved" } });
  return new Response(null, { status: 200 });
}
