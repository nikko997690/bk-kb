# Space X. KB Private Bank — Backend

Backend is a Node.js + Express app using Prisma with PostgreSQL. It contains core auth, ledger, transactions, and admin APIs.

Quick start (development):

1. Copy `.env.example` to `.env` and edit values.
2. Start Postgres (via docker-compose) and run `npx prisma migrate dev`.
3. Run `npm install` then `npm run dev`.

Create admin:

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your env and run:

```
npm run create-admin
```
