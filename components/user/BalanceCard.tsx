import React from 'react';

export default function BalanceCard({ balance }: { balance: number }) {
  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="text-lg">Available Balance</h3>
      <p className="text-2xl font-bold">${balance.toFixed(2)}</p>
    </div>
  );
}
