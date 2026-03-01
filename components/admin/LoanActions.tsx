"use client";

import { useState } from "react";

export function ApproveLoanForm({ loanId }: { loanId: string }) {
  const handle = async () => {
    await fetch("/api/admin/loan/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ loanId }),
    });
    window.location.reload();
  };
  return (
    <button onClick={handle} className="bg-green-500 text-white px-2 py-1 rounded text-xs">
      Approve
    </button>
  );
}

export function RejectLoanForm({ loanId }: { loanId: string }) {
  const [reason, setReason] = useState("");
  const handle = async () => {
    await fetch("/api/admin/loan/reject", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ loanId, reason }),
    });
    window.location.reload();
  };
  return (
    <div className="inline-block">
      <input
        className="border px-1 py-0.5 text-xs mr-1 text-black"
        placeholder="reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <button onClick={handle} className="bg-red-500 text-white px-2 py-1 rounded text-xs">
        Reject
      </button>
    </div>
  );
}
