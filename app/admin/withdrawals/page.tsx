import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ApproveForm, RejectForm } from "@/components/admin/TransactionActions";

export default async function AdminWithdrawalsPage() {
  const session = await auth();
  if (!(session?.user as any)?.isAdmin) redirect("/admin/login");

  const txs = await prisma.transaction.findMany({
    where: { transaction_type: "withdrawal" },
    orderBy: { created_at: "desc" },
  });

  return (
    <div className="p-8 space-y-6 text-black bg-white min-h-screen">
      <h2 className="text-2xl font-semibold">Withdrawal Requests</h2>
      <table className="w-full table-auto border-collapse">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2 text-left">User</th>
            <th className="p-2 text-left">Amount</th>
            <th className="p-2 text-left">Currency</th>
            <th className="p-2 text-left">Status</th>
            <th className="p-2 text-left">Date</th>
            <th className="p-2 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {txs.map((t) => (
            <tr key={t.id} className="border-b">
              <td className="p-2">{t.user_id}</td>
              <td className="p-2">{t.amount.toString()}</td>
              <td className="p-2">{t.currency}</td>
              <td className="p-2">{t.status}</td>
              <td className="p-2">{new Date(t.created_at).toLocaleString()}</td>
              <td className="p-2 space-x-1">
                <ApproveForm txId={t.id} />
                <RejectForm txId={t.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
