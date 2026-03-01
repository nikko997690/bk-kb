import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function AdminRoot() {
  const session = await auth();
  if (!(session?.user as any)?.isAdmin) redirect("/admin/login");

  return (
    <div className="p-8 text-black bg-white min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <nav className="space-x-4 flex flex-wrap gap-4">
        <Link href="/admin/users" className="text-blue-600 hover:underline">
          Users
        </Link>
        <Link href="/admin/transactions" className="text-blue-600 hover:underline">
          Transactions
        </Link>
        <Link href="/admin/withdrawals" className="text-blue-600 hover:underline">
          Withdrawals
        </Link>
        <Link href="/admin/support" className="text-blue-600 hover:underline">
          Support
        </Link>
        <Link href="/admin/cards" className="text-blue-600 hover:underline">
          Cards
        </Link>
        <Link href="/admin/loans" className="text-blue-600 hover:underline">
          Loans
        </Link>
        <Link href="/admin/analytics" className="text-blue-600 hover:underline">
          Analytics
        </Link>
      </nav>
    </div>
  );
}
