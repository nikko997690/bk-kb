# Architecture Overview

Space X. KB Private Bank is structured for production readiness with separation of concerns:

- Frontend: Next.js app (UI, client-side auth, sockets)
- Backend: Express API (auth, ledger, transactions, admin, socket.io)
- Database: PostgreSQL with Prisma ORM
- Infrastructure: Docker + docker-compose

Key design points:
- Double-entry ledger implemented via `LedgerEntry` and `LedgerEntryGroup`.
- Role-based access control via `role` on `User` and JWT stored in HTTP-only cookie.
- Admin actions are persisted to `AdminLog`.
- Support chat via Socket.io and persisted `SupportMessage` records.
