import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { useState } from "react";

export default async function AdminTransactionsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.isAdmin) redirect("/admin/login");

  const txs = await prisma.transaction.findMany({
    orderBy: { created_at: "desc" },
  });

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-2xl font-semibold">All Transactions</h2>
      <table className="w-full table-auto border-collapse">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2">User</th>
            <th className="p-2">Type</th>
            <th classhttps://jsonplaceholder.typicode.com/posts/className="p-2">Amount</th>
            <th className="p-2">Curr</th>
            <th className="p-2">Status</th>
            <th className="p-2">Date</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {txs.map((t) => (
            <tr key={t.id} className="border-b">
              <td className="p-2">{t.user_id}</td>
              <td className="p-2">{t.transaction_type}</td>
              <td className="p-2">{t.amount}</td>
              <td className="p-2">{t.currency}</td>
              <td className="p-2">{t.status}</td>
              <td className="p-2">{new Date(t.created_at).toLocaleString()}</td>
              <td className="p-2 space-x-1">
                <ApproveForm txId={t.id} />
                <RejectForm txId={t.id} />
                <a href={`/admin/transactions/${t.id}/edit`} className="text-blue-600 hover:underline">Edit</a>
                <DeleteForm txId={t.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ApproveForm({ txId }: { txId: string }) {
  "use client";
  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/admin/transaction/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: txId }),
    });
    window.location.reload();
  };
  return (
    <button onClick={handle} className="bg-green-500 text-white px-2 py-1 rounded text-xs">
      Approve
    </button>
  );
}

function RejectForm({ txId }: { txId: string }) {
  "use client";
  const [reason, setReason] = useState("");
  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/admin/transaction/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: txId, reason }),
    });
    window.location.reload();
  };
  return (
    <form onSubmit={handle} className="inline-block">
      <input
        className="border px-1 py-0.5 text-xs mr-1"
        placeholder="reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <button type="submit" className="bg-red-500 text-white px-2 py-1 rounded text-xs">
        Reject
      </button>
    </form>
  );
}

function DeleteForm({ txId }: { txId: string }) {
  "use client";
  const handle = async () => {
    if (!confirm("Delete transaction?")) return;
    await fetch(`/api/admin/transaction/delete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: txId }),
    });
    window.location.reload();
  };
  return (
    <button onClick={handle} className="bg-gray-500 text-white px-2 py-1 rounded text-xs">
      Delete
    </button>
  );
}
