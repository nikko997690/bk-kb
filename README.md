# Space X. KB Private Bank — MVP

This repository contains a production-structured MVP for a simulated investment broker and private banking web app.

Key features include:
- Full registration/login with email verification and impersonation support
- Admin panel: manage users, approve/reject transactions, withdrawals, loans, and cards
- User dashboard: balance, deposit, withdraw, transactions, support chat, investments, loans, cards, analytics
- Mock investment trading with buy/sell and portfolio valuation
- Loan application, disbursement, and repayment workflow
- Dark/light theme toggle and responsive layout for desktop/mobile


Services:
- Frontend: Next.js + Tailwind (http://localhost:3000)
- Backend: Node.js + Express + Prisma + PostgreSQL (http://localhost:5000)

Quickstart (Local development):

1. Copy `.env.example` to `.env.local` at the project root and adjust values (DATABASE_URL, SMTP credentials, etc.).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Next.js development server:
   ```bash
   npm run dev
   ```
   The app (front‑end/API) will be available at http://localhost:3000.
4. Initialize the database and run Prisma migrations:
   ```bash
   npx prisma migrate dev --preview-feature
   ```
5. Generate Prisma client (happens automatically during migrate but you can run separately):
   ```bash
   npm run prisma:generate
   ```
6. Seed the database with the default admin account:
   ```bash
   npm run seed
   ```
   (credentials: **admin@example.com / Admin123!**)

### Development notes
- The Next.js project lives at the repository root. The old `frontend` directory has been removed.
- All server logic (auth, transactions, support, etc.) is handled with Next.js API routes and server actions.
- User emails are sent via Nodemailer using the SMTP credentials defined in `.env.local`.

### Deploying to Vercel
1. Push the repository to GitHub (e.g. `https://github.com/monkeycalm7888890/spacebannk.git`).
2. Import the project into Vercel and connect it to the GitHub repo.
3. Add the environment variables in Vercel (see `.env.example`). Use Vercel secrets for sensitive values.
4. Vercel will run `npm install` and `npm run build` automatically. After deployment, run migrations via the Vercel Web UI or CLI:
   ```bash
   npx prisma migrate deploy
   ```
5. Create the admin user in production by running the seed script on the server or via a local CLI that points at the production database.

> Ensure the `DATABASE_URL` points to your Neon/Supabase instance. Use `NEXTAUTH_URL` set to your Vercel domain.

### Quick commands
```bash
# after cloning
npm install
npm run dev
npm run prisma:migrate  # dev only
npm run seed             # local admin
```
Access:
- App (frontend + API): http://localhost:3000

> ⚠️ Docker has been removed from this repository per the current project requirements. All references to containers and compose files are obsolete.
