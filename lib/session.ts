import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import prisma from "./prisma";

export async function getCurrentUser(searchParams?: { impersonate?: string }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;
  // if admin and impersonate is requested, load that user instead
  if (session.user.isAdmin && searchParams?.impersonate) {
    const imp = await prisma.user.findUnique({
      where: { id: searchParams.impersonate },
    });
    if (imp) return imp;
  }
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  return user;
}
