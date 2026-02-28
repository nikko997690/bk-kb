import React from "react";
import Link from "next/link";

export default function Navigation() {
  return (
    <nav className="bg-gray-800 text-white p-4 flex justify-between items-center">
      <Link href="/"><a className="font-bold">KB Bank</a></Link>
      <div className="space-x-4">
        <Link href="/dashboard"><a>Dashboard</a></Link>
        <Link href="/dashboard/support"><a>Support</a></Link>
      </div>
    </nav>
  );
}
