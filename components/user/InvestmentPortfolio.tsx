import React from "react";

export default function InvestmentPortfolio({ positions }: { positions: any[] }) {
  return (
    <div className="space-y-4">
      {positions.map((p) => (
        <div key={p.id} className="border p-4 rounded">
          <h4>{p.asset}</h4>
          <p>Qty: {p.quantity}</p>
          <p>Value: ${p.currentValue.toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
}
