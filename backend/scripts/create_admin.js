require('dotenv').config();
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || 'admin@spacexkb.local';
  const password = process.env.ADMIN_PASSWORD || 'AdminPass123!';
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return console.log('Admin already exists:', email);

  const password_hash = await bcrypt.hash(password, 10);
  const admin = await prisma.user.create({ data: { full_name: 'Admin', email, password_hash, role: 'ADMIN' } });
  console.log('Created admin:', admin.email);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
