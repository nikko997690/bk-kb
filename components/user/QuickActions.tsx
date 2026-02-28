import React from "react";
import Link from "next/link";

export default function QuickActions() {
  return (
    <div className="flex space-x-4">
      <Link href="/dashboard/deposit"><a className="bg-blue-500 text-white px-4 py-2 rounded">Deposit</a></Link>
      <Link href="/dashboard/withdraw"><a className="bg-yellow-500 text-white px-4 py-2 rounded">Withdraw</a></Link>
      <Link href="/dashboard/transfer"><a className="bg-purple-500 text-white px-4 py-2 rounded">Transfer</a></Link>
    </div>
  );
}
