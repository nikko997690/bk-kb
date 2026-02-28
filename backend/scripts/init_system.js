require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main(){
  // create system bank user
  const bankEmail = process.env.BANK_EMAIL || 'bank@spacexkb.local';
  let bank = await prisma.user.findUnique({ where: { email: bankEmail } });
  if (!bank) {
    bank = await prisma.user.create({ data: { full_name: 'Space X. KB Bank', email: bankEmail, password_hash: 'SYSTEM', role: 'ADMIN' } });
    console.log('Created bank user:', bank.email);
  }

  const currencies = ['USD','USDT','BTC','ETH'];
  for(const cur of currencies){
    const existing = await prisma.account.findFirst({ where: { userId: bank.id, currency: cur } });
    if (!existing){
      await prisma.account.create({ data: { userId: bank.id, currency: cur, name: `BANK_RESERVE_${cur}` } });
      console.log('Created bank reserve account for', cur);
    }
  }

  console.log('System init complete');
}

main().catch(e=>{ console.error(e); process.exit(1); }).finally(()=>prisma.$disconnect());
