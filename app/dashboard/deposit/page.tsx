import Link from "next/link";

export default function DepositPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-6">Add Money</h1>
      <ul className="space-y-4">
        <li>
          <Link href="/dashboard/deposit/crypto" className="text-blue-600 hover:underline">
            Cryptocurrency
          </Link>
        </li>
        <li>
          <Link href="#" className="text-blue-600 hover:underline">
            PayPal (coming soon)
          </Link>
        </li>
        <li>
          <Link href="#" className="text-blue-600 hover:underline">
            Bank Transfer (coming soon)
          </Link>
        </li>
        <li>
          <Link href="#" className="text-blue-600 hover:underline">
            CashApp (coming soon)
          </Link>
        </li>
        <li>
          <Link href="#" className="text-blue-600 hover:underline">
            Gift Card (coming soon)
          </Link>
        </li>
      </ul>
    </div>
  );
}
