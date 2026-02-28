import React, { useState } from "react";

export default function LoanApplication({ onApply }: { onApply: (amt: number) => void }) {
  const [amount, setAmount] = useState("");
  return (
    <div className="bg-white p-6 rounded">
      <h2 className="text-xl mb-4">Apply for Loan</h2>
      <input
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="border px-2 py-1 w-full mb-4"
      />
      <button
        onClick={() => onApply(parseFloat(amount))}
        className="bg-green-500 text-white px-4 py-2 rounded"
      >
        Submit
      </button>
    </div>
  );
}
