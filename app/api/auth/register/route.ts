import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hash } from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { sendEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const { first_name, last_name, email, password } = await req.json();
    if (!email || !password || !first_name || !last_name) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    const existing = await prisma.user.findUnique({ where: { email: (email as string).toLowerCase() } });
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 400 });
    }
    const hashPw = await hash(password, 12);
    const user = await prisma.user.create({
      data: {
        first_name,
        last_name,
        email: (email as string).toLowerCase(),
        password_hash: hashPw,
        is_verified: false,
      },
    });
    // create USD account automatically
    await prisma.account.create({
      data: {
        user_id: user.id,
        currency: "USD",
        account_type: "cash",
        account_number: uuidv4(),
        balance: 0,
      },
    });
    // verification token
    const token = uuidv4();
    const expire = new Date();
    expire.setDate(expire.getDate() + 1);
    await prisma.emailVerificationToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt: expire,
      },
    });
    const verifyUrl = `${process.env.NEXTAUTH_URL}/verify?token=${token}`;
    await sendEmail({
      to: user.email,
      subject: "Verify your email",
      text: `Click the following link to verify your email: ${verifyUrl}`,
    });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 });
  }
}
