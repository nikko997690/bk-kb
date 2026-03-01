"use client";

import { useState } from "react";

export function AddFundsForm({ userId }: { userId: string }) {
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, amount: parseFloat(amount), currency, action: "add" }),
    });
    window.location.reload();
  };

  return (
    <form onSubmit={handleSubmit} className="inline-block">
      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        className="border px-1 py-0.5 mr-1 text-black"
      >
        {["USD", "BTC", "ETH", "USDT"].map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <input
        type="number"
        step="0.01"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="border px-1 py-0.5 mr-1 w-20 text-black"
        placeholder="0.00"
      />
      <button
        type="submit"
        className="bg-green-500 text-white px-2 py-1 rounded text-sm"
      >
        +Funds
      </button>
    </form>
  );
}

export function RemoveFundsForm({ userId }: { userId: string }) {
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, amount: parseFloat(amount), currency, action: "remove" }),
    });
    window.location.reload();
  };

  return (
    <form onSubmit={handleSubmit} className="inline-block">
      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        className="border px-1 py-0.5 mr-1 text-black"
      >
        {["USD", "BTC", "ETH", "USDT"].map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <input
        type="number"
        step="0.01"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="border px-1 py-0.5 mr-1 w-20 text-black"
        placeholder="0.00"
      />
      <button
        type="submit"
        className="bg-red-500 text-white px-2 py-1 rounded text-sm"
      >
        -Funds
      </button>
    </form>
  );
}

export function SupportReplyForm({ userId }: { userId: string }) {
  const [text, setText] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, message: text }),
    });
    window.location.reload();
  };

  return (
    <form onSubmit={handleSubmit} className="inline-block">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="border px-1 py-0.5 mr-1 w-40 text-black"
        placeholder="reply…"
      />
      <button
        type="submit"
        className="bg-blue-500 text-white px-2 py-1 rounded text-sm"
      >
        Reply
      </button>
    </form>
  );
}
