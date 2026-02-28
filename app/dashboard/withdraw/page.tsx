import { getCurrentUser } from "@/lib/session";
import prisma from "@/lib/prisma";

export default async function WithdrawPage({ searchParams }: { searchParams?: { impersonate?: string } }) {
  const user = await getCurrentUser(searchParams);
  if (!user) return <p>Please log in.</p>;

  const handleWithdraw = async (formData: FormData) => {
    'use server';
    const amt = parseFloat(formData.get('amount') as string);
    const method = formData.get('method') as string;
    if (!amt || !method) return;
    await prisma.transaction.create({
      data: {
        user_id: user.id,
        amount: amt,
        currency: 'USD',
        transaction_type: 'withdrawal',
        status: 'pending',
        payment_method: method,
      },
    });
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-semibold">Withdraw Funds</h1>
      <form action={handleWithdraw} className="space-y-4 max-w-md">
        <div>
          <label className="block">Amount</label>
          <input name="amount" type="number" step="0.01" className="border px-2 py-1 w-full" required />
        </div>
        <div>
          <label className="block">Method</label>
          <select name="method" className="border px-2 py-1 w-full">
            <option value="bank_transfer">Bank Transfer</option>
            <option value="crypto">Crypto</option>
            <option value="paypal">PayPal</option>
            <option value="cashapp">CashApp</option>
          </select>
        </div>
        <button type="submit" className="bg-red-500 text-white px-4 py-2 rounded">
          Request Withdrawal
        </button>
      </form>
    </div>
  );
}
