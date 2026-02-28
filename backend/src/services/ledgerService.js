const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Create a double-entry ledger record: one debit, one credit.
 * @param {Object} opts
 * @param {string} opts.accountDebitId
 * @param {string} opts.accountCreditId
 * @param {number} opts.amount
 * @param {string} opts.currency
 * @param {string} opts.reference
 */
async function createDoubleEntry({ debitAccountId, creditAccountId, amount, currency = 'USD', reference = '' }) {
  if (amount <= 0) throw new Error('Amount must be positive');

  const tx = await prisma.$transaction(async (prismaTx) => {
    const entryGroup = await prismaTx.ledgerEntryGroup.create({ data: { reference } });

    const debit = await prismaTx.ledgerEntry.create({
      data: {
        accountId: debitAccountId,
        type: 'DEBIT',
        amount,
        currency,
        status: 'CONFIRMED',
        groupId: entryGroup.id
      }
    });

    const credit = await prismaTx.ledgerEntry.create({
      data: {
        accountId: creditAccountId,
        type: 'CREDIT',
        amount,
        currency,
        status: 'CONFIRMED',
        groupId: entryGroup.id
      }
    });

    return { debit, credit };
  });

  return tx;
}

module.exports = { createDoubleEntry };
