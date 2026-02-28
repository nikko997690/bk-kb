import React from 'react';
import Link from 'next/link';

export default function DepositMethods() {
  return (
    <div className="space-y-2">
      <Link href="/dashboard/deposit/bank"><a className="block bg-gray-200 p-4 rounded">Bank transfer</a></Link>
      <Link href="/dashboard/deposit/crypto"><a className="block bg-gray-200 p-4 rounded">Cryptocurrency</a></Link>
    </div>
  );
}
