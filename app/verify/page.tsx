import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  const token = searchParams.token;
  if (!token) return <p>Invalid verification link.</p>;
  const record = await prisma.emailVerificationToken.findUnique({
    where: { token },
    include: { user: true },
  });
  if (!record) return <p>Token not found or expired.</p>;
  if (record.expiresAt < new Date()) {
    await prisma.emailVerificationToken.delete({ where: { id: record.id } });
    return <p>Token expired.</p>;
  }
  await prisma.user.update({
    where: { id: record.userId },
    data: { is_verified: true },
  });
  await prisma.emailVerificationToken.delete({ where: { id: record.id } });
  // after verifying redirect to login with message
  redirect("/auth/login?verified=1");
}
