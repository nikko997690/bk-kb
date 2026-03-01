"use client";

import { useState } from "react";

export function ApproveForm({ txId }: { txId: string }) {
  const handle = async () => {
    await fetch("/api/admin/transaction/approve", {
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

export function RejectForm({ txId }: { txId: string }) {
  const [reason, setReason] = useState("");
  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/transaction/reject", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: txId, reason }),
    });
    window.location.reload();
  };
  return (
    <form onSubmit={handle} className="inline-block">
      <input
        className="border px-1 py-0.5 text-xs mr-1 text-black"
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

export function DeleteForm({ txId }: { txId: string }) {
  const handle = async () => {
    if (!confirm("Delete transaction?")) return;
    await fetch("/api/admin/transaction/delete", {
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
