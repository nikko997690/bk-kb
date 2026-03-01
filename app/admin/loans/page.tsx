import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ApproveLoanForm, RejectLoanForm } from "@/components/admin/LoanActions";

export default async function AdminLoansPage() {
  const session = await auth();
  if (!(session?.user as any)?.isAdmin) redirect("/admin/login");

  const loans = await prisma.loan.findMany({
    orderBy: { created_at: "desc" },
    include: { payments: true }
  });

  return (
    <div className="p-8 space-y-6 text-black bg-white min-h-screen">
      <h2 className="text-2xl font-semibold">Loan Applications</h2>
      <table className="w-full table-auto border-collapse">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2 text-left">User</th>
            <th className="p-2 text-left">Amount</th>
            <th className="p-2 text-left">Duration</th>
            <th className="p-2 text-left">Payments</th>
            <th className="p-2 text-left">Status</th>
            <th className="p-2 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {loans.map((l) => (
            <tr key={l.id} className="border-b">
              <td className="p-2">{l.userId}</td>
              <td className="p-2">{l.amount.toString()}</td>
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
