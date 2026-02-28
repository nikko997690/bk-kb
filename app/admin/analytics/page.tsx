import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminAnalyticsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.isAdmin) redirect("/admin/login");

  const userCount = await prisma.user.count();
  const depositAgg = await prisma.transaction.aggregate({
    where: { transaction_type: "DEPOSIT", status: "completed" },
    _sum: { amount: true },
  });
  const withdrawalAgg = await prisma.transaction.aggregate({
    where: { transaction_type: "WITHDRAWAL", status: "completed" },
    _sum: { amount: true },
  });
  const loanCount = await prisma.loan.count();
  const cardCount = await prisma.card.count();

  const dep = depositAgg._sum.amount || 0;
  const wit = withdrawalAgg._sum.amount || 0;
  const maxVal = Math.max(dep, wit, 1);
  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-semibold">Platform Analytics</h1>
      <div className="space-y-2">
        <div>Total Users: {userCount}</div>
        <div>Total Deposits: ${dep}</div>
        <div>Total Withdrawals: ${wit}</div>
        <div>Total Loans: {loanCount}</div>
        <div>Total Card Applications: {cardCount}</div>
      </div>
      <h2 className="text-xl font-semibold mt-4">Activity Chart</h2>
      <div className="w-full h-40 flex items-end space-x-4">
        <div className="flex flex-col items-center">
          <div className="bg-green-500 w-6" style={{ height: `${(dep / maxVal) * 100}%` }} />
          <span className="text-sm mt-1">Deposits</span>
        </div>
        <div className="flex flex-col items-center">
          <div className="bg-red-500 w-6" style={{ height: `${(wit / maxVal) * 100}%` }} />
          <span className="text-sm mt-1">Withdrawals</span>
        </div>
      </div>
    </div>
  );
}