import { getCurrentUser } from "@/lib/session";
import prisma from "@/lib/prisma";

export default async function TransactionsPage({ searchParams }: { searchParams?: { impersonate?: string } }) {
  const user = await getCurrentUser(searchParams);
  if (!user) return <p>Please log in.</p>;
  const txs = await prisma.transaction.findMany({
    where: { user_id: user.id },
    orderBy: { created_at: "desc" },
  });

  return (
    <div className="p-8 text-black bg-white min-h-screen">
      <h1 className="text-2xl font-semibold mb-4">Transaction History</h1>
      {txs.length === 0 ? (
        <p>No transactions yet.</p>
      ) : (
        <table className="w-full table-auto border-collapse">
          <thead>
            <tr className="bg-gray-200 text-left">
              <th className="p-2">Type</th>
              <th className="p-2">Amount</th>
              <th className="p-2">Currency</th>
              <th className="p-2">Status</th>
              <th className="p-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {txs.map((t) => (
              <tr key={t.id} className="border-b">
                <td className="p-2">{t.transaction_type}</td>
                <td className="p-2">{t.amount.toString()}</td>
                <td className="p-2">{t.currency}</td>
                <td className="p-2">{t.status}</td>
                <td className="p-2">{new Date(t.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
