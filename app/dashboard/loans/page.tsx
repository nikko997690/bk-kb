"use client";

import { useEffect, useState } from "react";

export default function LoansPage({ searchParams }: { searchParams?: { impersonate?: string } }) {
  const [user, setUser] = useState<any>(null);
  const [apps, setApps] = useState<any[]>([]);
  const [amount, setAmount] = useState(0);
  const [purpose, setPurpose] = useState("");
  const [duration, setDuration] = useState(12);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/auth/me?impersonate=${searchParams?.impersonate||""}`);
      const u = await res.json();
      setUser(u);
      if (u) {
        const r = await fetch(`/api/loan?userId=${u.id}`);
        const data = await r.json();
        setApps(data);
      }
    }
    load();
  }, [searchParams]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    await fetch('/api/loan', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ userId: user.id, amount, purpose, duration })
    });
    const r = await fetch(`/api/loan?userId=${user.id}`);
    setApps(await r.json());
  };

  if (!user) return <p>Loading...</p>;
  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-semibold">Loans</h1>
      <form onSubmit={handleApply} className="space-y-4 max-w-md">
        <div>
          <label className="block">Amount</label>
          <input type="number" value={amount} onChange={e=>setAmount(parseFloat(e.target.value))} className="border px-2 py-1 w-full" required />
        </div>
        <div>
          <label className="block">Purpose</label>
          <input value={purpose} onChange={e=>setPurpose(e.target.value)} className="border px-2 py-1 w-full" />
        </div>
        <div>
          <label className="block">Duration (months)</label>
          <input type="number" value={duration} onChange={e=>setDuration(parseInt(e.target.value))} className="border px-2 py-1 w-full" />
        </div>
        <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded">Apply</button>
      </form>
      <h2 className="text-xl font-semibold">Your Applications</h2>
      <ul className="space-y-2">
        {apps.map(a=>(
          <li key={a.id} className="border p-2 rounded">
            <div>${a.amount} - {a.status}</div>
            {a.payments && a.payments.length > 0 && (
              <div className="text-sm text-gray-600">
                Paid: ${a.payments.reduce((sum:any,p:any)=>sum+parseFloat(p.amount),0).toFixed(2)}
              </div>
            )}
            {(a.status === 'APPROVED' || a.status === 'DISBURSED') && (
              <div className="mt-2">
                <button
                  onClick={async () => {
                    const amt = prompt('Amount to repay?');
                    if (amt) {
                      await fetch('/api/loan/pay', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ loanId: a.id, amount: parseFloat(amt), userId: user.id }),
                      });
                      const r = await fetch(`/api/loan?userId=${user.id}`);
                      setApps(await r.json());
                    }
                  }}
                  className="bg-blue-500 text-white px-2 py-1 rounded text-sm"
                >
                  Make Payment
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
