import { compare, hash } from "bcryptjs";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "./prisma";
import { sendLoginNotification, sendWelcomeEmail } from "./email";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await prisma.user.findUnique({ where: { email: credentials.email.toLowerCase() } });
        if (!user) return null;
        if (!user.isVerified) throw new Error("Email not verified");
        if (user.isFrozen) throw new Error("Account frozen");
        const isPasswordValid = await compare(credentials.password, user.password);
        if (!isPasswordValid) return null;
        await prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } });
        const ip = (req?.headers as any)?.['x-forwarded-for'] || (req?.headers as any)?.['x-real-ip'] || 'Unknown';
        const userAgent = (req?.headers as any)?.['user-agent'] || 'Unknown';
        await sendLoginNotification(user.email, ip as string, userAgent as string);
        return {
          id: user.id,
          email: user.email,
          name: `${(user.firstName || '')} ${(user.lastName || '')}`.trim(),
          firstName: user.firstName,
          lastName: user.lastName,
          isAdmin: user.isAdmin,
        } as any;
      },
    }),
  ],
  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id;
        token.isAdmin = (user as any).isAdmin;
        token.firstName = (user as any).firstName;
        token.lastName = (user as any).lastName;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        (session.user as any).id = token.id as string;
        (session.user as any).isAdmin = token.isAdmin as boolean;
        (session.user as any).firstName = token.firstName as string;
        (session.user as any).lastName = token.lastName as string;
      }
      return session;
    },
  },
  pages: { signIn: '/auth/login', error: '/auth/error' },
  events: {
    async signIn({ user, isNewUser }) {
      if (isNewUser) {
        await sendWelcomeEmail(user.email!, (user as any).firstName || 'User');
      }
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export async function createAdminUser() {
  const adminEmail = 'admin@spacexkb.com';
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existing) {
    const hashedPassword = await hash('AdminPass123!', 12);
    await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        firstName: 'System',
        lastName: 'Admin',
        isAdmin: true,
        isVerified: true,
      },
    });
    console.log('Admin created: admin@spacexkb.com / AdminPass123!');
  }
}

export default authOptions;
