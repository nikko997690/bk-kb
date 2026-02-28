const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const ledgerService = require('../services/ledgerService');
const emailService = require('../services/emailService');

async function listUsers(req, res) {
  const users = await prisma.user.findMany({ select: { id: true, full_name: true, email: true, role: true, is_frozen: true, created_at: true, last_login: true } });
  res.json(users);
}

async function findOrCreateAccount(userId, currency, name) {
  let account = await prisma.account.findFirst({ where: { userId, currency } });
  if (!account) {
    account = await prisma.account.create({ data: { userId, currency, name: name || `${currency} Account` } });
  }
  return account;
}

async function addFunds(req, res) {
  try {
    const { userId, amount, currency, note } = req.body;
    if (!userId || !amount || !currency) return res.status(400).json({ error: 'Missing fields' });

    const targetAccount = await findOrCreateAccount(userId, currency);

    // use admin's own reserve account as source
    const adminReserve = await findOrCreateAccount(req.user.id, currency, `BANK_RESERVE_${currency}`);

    const { debit, credit } = await ledgerService.createDoubleEntry({ debitAccountId: adminReserve.id, creditAccountId: targetAccount.id, amount: Number(amount), currency, reference: note || 'Admin credit' });

    await prisma.transaction.create({ data: { userId, amount: Number(amount), currency, type: 'ADMIN_CREDIT', status: 'COMPLETED', meta: { creditEntryId: credit.id } } });
    await prisma.adminLog.create({ data: { adminId: req.user.id, action: 'ADD_FUNDS', meta: { userId, amount, currency, note } } });

    // notify user
    const user = await prisma.user.findUnique({ where: { id: userId } });
    try { await emailService.notifyAdminBalanceChange(user.email, user.full_name, amount, currency, note); } catch (_) {}

    res.json({ ok: true, debit, credit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function deductFunds(req, res) {
  try {
    const { userId, amount, currency, note } = req.body;
    if (!userId || !amount || !currency) return res.status(400).json({ error: 'Missing fields' });

    const targetAccount = await findOrCreateAccount(userId, currency);
    const adminReserve = await findOrCreateAccount(req.user.id, currency, `BANK_RESERVE_${currency}`);

    // To deduct funds, debit user account, credit bank reserve
    const { debit, credit } = await ledgerService.createDoubleEntry({ debitAccountId: targetAccount.id, creditAccountId: adminReserve.id, amount: Number(amount), currency, reference: note || 'Admin debit' });

    await prisma.transaction.create({ data: { userId, amount: Number(amount), currency, type: 'ADMIN_DEBIT', status: 'COMPLETED', meta: { debitEntryId: debit.id } } });
    await prisma.adminLog.create({ data: { adminId: req.user.id, action: 'DEDUCT_FUNDS', meta: { userId, amount, currency, note } } });

    // notify user
    const user = await prisma.user.findUnique({ where: { id: userId } });
    try { await emailService.notifyAdminBalanceChange(user.email, user.full_name, -Math.abs(amount), currency, note); } catch (_) {}

    res.json({ ok: true, debit, credit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { listUsers, addFunds, deductFunds };
