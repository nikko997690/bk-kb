import { compare, hash } from "bcryptjs";
import type { NextAuthConfig } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "./prisma";
import { sendLoginNotification, sendWelcomeEmail } from "./email";

export const authOptions: NextAuthConfig = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await prisma.user.findUnique({ where: { email: (credentials.email as string).toLowerCase() } });
        if (!user) return null;
        if (!user.is_verified) throw new Error("Email not verified");
        if (user.is_frozen) throw new Error("Account frozen");
        const isPasswordValid = await compare(credentials.password as string, user.password_hash);
        if (!isPasswordValid) return null;
        await prisma.user.update({ where: { id: user.id }, data: { last_login: new Date() } });

        return {
          id: user.id,
          email: user.email,
          name: `${(user.first_name || '')} ${(user.last_name || '')}`.trim(),
          firstName: user.first_name,
          lastName: user.last_name,
          isAdmin: user.is_admin,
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
      if (token && session.user) {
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
        password_hash: hashedPassword,
        first_name: 'System',
        last_name: 'Admin',
        is_admin: true,
        is_verified: true,
      },
    });
    console.log('Admin created: admin@spacexkb.com / AdminPass123!');
  }
}

export default authOptions;
