import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminRoot() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.isAdmin) redirect("/admin/login");

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <nav className="space-x-4 flex flex-wrap gap-4">
        <Link href="/admin/users">
          <a className="text-blue-600 hover:underline">Users</a>
        </Link>
        <Link href="/admin/transactions">
          <a className="text-blue-600 hover:underline">Transactions</a>
        </Link>
        <Link href="/admin/withdrawals">
          <a className="text-blue-600 hover:underline">Withdrawals</a>
        </Link>
        <Link href="/admin/support">
          <a className="text-blue-600 hover:underline">Support</a>
        </Link>
        <Link href="/admin/cards">
          <a className="text-blue-600 hover:underline">Cards</a>
        </Link>
        <Link href="/admin/loans">
          <a className="text-blue-600 hover:underline">Loans</a>
        </Link>
        <Link href="/admin/analytics">
          <a className="text-blue-600 hover:underline">Analytics</a>
        </Link>
      </nav>
    </div>
  );
}
