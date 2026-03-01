import { getCurrentUser } from "@/lib/session";
import prisma from "@/lib/prisma";

export default async function UserAnalytics({ searchParams }: { searchParams?: { impersonate?: string } }) {
  const user = await getCurrentUser(searchParams);
  if (!user) return <p>Please log in.</p>;

  const depositTotal = await prisma.transaction.aggregate({
    where: { user_id: user.id, transaction_type: "DEPOSIT", status: "completed" },
    _sum: { amount: true },
  });
  const withdrawTotal = await prisma.transaction.aggregate({
    where: { user_id: user.id, transaction_type: "WITHDRAWAL", status: "completed" },
    _sum: { amount: true },
  });
  const loanCount = await prisma.loan.count({ where: { userId: user.id } });

  const dep = Number(depositTotal._sum.amount || 0);
  const wit = Number(withdrawTotal._sum.amount || 0);
  const maxVal = Math.max(dep, wit, 1);
  return (
    <div className="p-8 space-y-6 text-black bg-white min-h-screen">
      <h1 className="text-2xl font-semibold">Your Analytics</h1>
      <div className="space-y-2">
        <div>Total Deposited: ${dep}</div>
        <div>Total Withdrawn: ${wit}</div>
        <div>Loans Applied: {loanCount}</div>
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
