import { auth } from "@/auth";
import prisma from "./prisma";

export async function getCurrentUser(searchParams?: { impersonate?: string }) {
  const session = await auth();
  if (!session?.user?.email) return null;
  // if admin and impersonate is requested, load that user instead
  if ((session.user as any).isAdmin && searchParams?.impersonate) {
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
