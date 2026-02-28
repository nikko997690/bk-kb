import React, { useState } from "react";

export default function CryptoDeposit({ onSubmit }: { onSubmit: (amt: number) => void }) {
  const [amount, setAmount] = useState("");
  return (
    <div className="bg-white p-6 rounded">
      <h2 className="text-xl mb-4">Crypto Deposit</h2>
      <input
        type="number"
        placeholder="Amount in USD"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="border px-2 py-1 w-full mb-4"
      />
      <button
        onClick={() => onSubmit(parseFloat(amount))}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Continue
      </button>
    </div>
  );
}
