# ER Diagram (models overview)

- User 1..* Account
- Account 1..* LedgerEntry -> LedgerEntryGroup groups paired entries
- User 1..* Transaction -> TransactionStatusHistory
- User 1..* Card -> CardTransaction
- User 1..* Loan -> LoanPayment
- SupportMessage stores conversations
- AdminLog records admin actions

Use `prisma/schema.prisma` as canonical schema.
