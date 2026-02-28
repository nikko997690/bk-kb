import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const imp = url.searchParams.get("impersonate");
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) return NextResponse.json(null);
  const isAdmin = token.isAdmin;
  if (isAdmin && imp) {
    const user = await prisma.user.findUnique({ where: { id: imp } });
    return NextResponse.json(user);
  }
  const user = await prisma.user.findUnique({ where: { email: token.email as string } });
  return NextResponse.json(user);
}