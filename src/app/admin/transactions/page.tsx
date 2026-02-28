"use client";

import { useEffect, useState } from "react";

export default function AdminTransactionsPage() {
  const [txs, setTxs] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/admin/transactions')
      .then(r => r.json())
      .then(setTxs)
      .catch(() => setTxs([]));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Transactions</h1>
      <div className="overflow-x-auto bg-white/5 rounded p-4">
        <table className="w-full text-left">
          <thead>
            <tr>
              <th className="py-2">ID</th>
              <th>User</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {txs.map(t => (
              <tr key={t.id} className="border-t border-white/5">
                <td className="py-2">{t.id}</td>
                <td>{t.user?.email || t.userId}</td>
                <td>{t.type}</td>
                <td>{t.amount} {t.currency}</td>
                <td>{t.status}</td>
                <td>{new Date(t.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
