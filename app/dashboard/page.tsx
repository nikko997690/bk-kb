import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import prisma from "@/lib/prisma";

export default async function DashboardPage({ searchParams }: { searchParams?: { impersonate?: string } }) {
  const user = await getCurrentUser(searchParams);
  if (!user) redirect("/auth/login");
  const usdAccount = await prisma.account.findFirst({
    where: { user_id: user.id, currency: "USD" },
  });
  if (!user.onboarded) {
    redirect("/dashboard/onboarding");
  }
  const balance = usdAccount?.balance.toFixed(2) || "0.00";

  return (
    <div className="glass p-8">
      <h1 className="text-2xl font-bold mb-4">Welcome, {user.first_name}</h1>
      <div className="mb-6">
        <div className="text-lg">Balance</div>
        <div className="text-4xl font-semibold">${balance}</div>
      </div>
      <div className="space-x-4 mb-6">
        <a
          href="/dashboard/deposit"
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Add Money
        </a>
        <a
          href="/dashboard/withdraw"
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Withdraw
        </a>
        <a
          href="/dashboard/transactions"
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          History
        </a>
      </div>
      <div className="space-x-4 mb-6">
        <a
          href="/dashboard/investments"
          className="text-purple-600 hover:underline"
        >
          Investments
        </a>
        <a
          href="/dashboard/loans"
          className="text-purple-600 hover:underline"
        >
          Loans
        </a>
        <a
          href="/dashboard/analytics"
          className="text-purple-600 hover:underline"
        >
          Analytics
        </a>
      </div>
      <div className="space-x-4">
        <a
          href="/dashboard/support"
          className="text-yellow-600 hover:underline"
        >
          Support Chat
        </a>
        <a
          href="/dashboard/cards"
          className="text-yellow-600 hover:underline"
        >
          My Cards
        </a>
      </div>
    </div>
  );
}
