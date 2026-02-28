(async function(){
  try{
    const prisma = require('../lib/prisma').default;
    const res = await prisma.user.findMany({ take: 1 });
    console.log('Prisma client reachable. Sample users count:', res.length);
    process.exit(0);
  }catch(e){
    console.error('Prisma check failed:', e.message || e);
    process.exit(3);
  }
})();
