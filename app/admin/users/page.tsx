import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { AddFundsForm, RemoveFundsForm, SupportReplyForm } from "@/components/admin/UserActions";
import Link from "next/link";

export default async function AdminUsersPage() {
  const session = await auth();
  if (!(session?.user as any)?.isAdmin) redirect("/admin/login");

  const users = await prisma.user.findMany({
    include: { accounts: true },
    orderBy: { created_at: "desc" },
  });

  return (
    <div className="p-8 space-y-6 text-black bg-white min-h-screen">
      <h2 className="text-2xl font-semibold">Registered users</h2>

      {users.length === 0 ? (
        <p>No users yet.</p>
      ) : (
        <table className="w-full table-auto border-collapse">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2 text-left">Name</th>
              <th className="p-2 text-left">Email</th>
              <th className="p-2 text-left">Balance (USD)</th>
              <th className="p-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const usdAcc = u.accounts.find((a) => a.currency === "USD");
              const bal = usdAcc?.balance.toString() || "0.00";
              return (
                <tr key={u.id} className="border-b">
                  <td className="p-2">{`${u.first_name} ${u.last_name}`}</td>
                  <td className="p-2">{u.email}</td>
                  <td className="p-2">${bal}</td>
                  <td className="p-2 space-x-2">
                    <AddFundsForm userId={u.id} />
                    <RemoveFundsForm userId={u.id} />
                    <SupportReplyForm userId={u.id} />
                    <Link
                      href={`/dashboard?impersonate=${u.id}`}
                      className="bg-yellow-500 text-black px-2 py-1 rounded text-sm inline-block"
                    >
                      Impersonate
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
