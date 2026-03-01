import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ApproveForm, RejectForm, DeleteForm } from "@/components/admin/TransactionActions";
import Link from "next/link";

export default async function AdminTransactionsPage() {
  const session = await auth();
  if (!(session?.user as any)?.isAdmin) redirect("/admin/login");

  const txs = await prisma.transaction.findMany({
    orderBy: { created_at: "desc" },
  });

  return (
    <div className="p-8 space-y-6 text-black bg-white min-h-screen">
      <h2 className="text-2xl font-semibold">All Transactions</h2>
      <table className="w-full table-auto border-collapse">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2 text-left">User</th>
            <th className="p-2 text-left">Type</th>
            <th className="p-2 text-left">Amount</th>
            <th className="p-2 text-left">Curr</th>
            <th className="p-2 text-left">Status</th>
            <th className="p-2 text-left">Date</th>
            <th className="p-2 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {txs.map((t) => (
            <tr key={t.id} className="border-b">
              <td className="p-2">{t.user_id}</td>
              <td className="p-2">{t.transaction_type}</td>
              <td className="p-2">{t.amount.toString()}</td>
              <td className="p-2">{t.currency}</td>
              <td className="p-2">{t.status}</td>
              <td className="p-2">{new Date(t.created_at).toLocaleString()}</td>
              <td className="p-2 space-x-1">
                <ApproveForm txId={t.id} />
                <RejectForm txId={t.id} />
                <Link href={`/admin/transactions/${t.id}/edit`} className="text-blue-600 hover:underline">
                  Edit
                </Link>
                <DeleteForm txId={t.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
