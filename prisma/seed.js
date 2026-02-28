import prisma from '../lib/prisma';
import bcrypt from 'bcrypt';

async function main() {
  const hash = await bcrypt.hash('Admin123!', 12);
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password_hash: hash,
      first_name: 'Super',
      last_name: 'Admin',
      is_admin: true,
      is_verified: true,
    },
  });
  console.log('admin user seeded (admin@example.com / Admin123!)');
}

main()
  .catch(console.error)
  .finally(() => process.exit());
