import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  const list = await prisma.user.findMany({ select: { id: true, email: true, first_name: true, last_name: true, is_admin: true, is_verified: true } });
  return NextResponse.json(list);
}