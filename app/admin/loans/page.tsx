import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { useState } from "react";

export default async function AdminLoansPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.isAdmin) redirect("/admin/login");

  const loans = await prisma.loan.findMany({ orderBy: { created_at: "desc" }, include: { payments: true } });

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-2xl font-semibold">Loan Applications</h2>
      <table className="w-full table-auto border-collapse">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2">User</th>
            <th className="p-2">Amount</th>
            <th className="p-2">Duration</th>
            <th className="p-2">Status</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {loans.map((l) => (
            <tr key={l.id} className="border-b">
              <td className="p-2">{l.userId}</td>
              <td className="p-2">{l.amount}</td>
              <td className="p-2">{l.duration} mo</td>
              <td className="p-2">
                {l.payments.length} payments (${l.payments.reduce((sum:any,p:any)=>sum+parseFloat(p.amount),0).toFixed(2)})
              </td>
              <td className="p-2">{l.status}</td>
              <td className="p-2 space-x-1">
                <ApproveLoanForm loanId={l.id} />
                <RejectLoanForm loanId={l.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ApproveLoanForm({ loanId }: { loanId: string }) {
  "use client";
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

function RejectLoanForm({ loanId }: { loanId: string }) {
  "use client";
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
        className="border px-1 py-0.5 text-xs mr-1"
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
