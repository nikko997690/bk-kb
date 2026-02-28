import { getCurrentUser } from "@/lib/session";
import prisma from "@/lib/prisma";

export const metadata = { title: "Crypto Deposit" };

export default async function CryptoDepositPage({ searchParams }: { searchParams?: { impersonate?: string } }) {
  const user = await getCurrentUser(searchParams);
  if (!user) return <p>Please log in.</p>;

  const handleDeposit = async (formData: FormData) => {
    'use server';
    const amount = parseFloat(formData.get('amount') as string);
    const currency = formData.get('currency') as string;
    const uId = formData.get('userId') as string;
    if (!amount || !currency || !uId) return;
    await prisma.transaction.create({
      data: {
        user_id: uId,
        amount,
        currency,
        transaction_type: 'deposit',
        status: 'pending',
      },
    });
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-semibold">Crypto Deposit</h1>
      <p>Send funds to one of the following addresses; then use the form to log the amount.</p>
      <ul className="list-disc ml-6">
        <li>Bitcoin: <code>bc1qxrp5ytlhkyu6dlthqak65fzva46j200mm66t82</code></li>
        <li>Ethereum / USDT: <code>0xDC18CC2b3386C65d9c15db4da20733B35aF34FF8</code></li>
      </ul>
      <form action={handleDeposit} className="space-y-4 w-full max-w-md">
        <input type="hidden" name="userId" value={user.id} />
        <div>
          <label className="block">Amount</label>
          <input name="amount" type="number" step="0.0001" className="border px-2 py-1 w-full" required />
        </div>
        <div>
          <label className="block">Currency</label>
          <select name="currency" className="border px-2 py-1 w-full">
            <option value="BTC">BTC</option>
            <option value="ETH">ETH</option>
            <option value="USDT">USDT</option>
          </select>
        </div>
        <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded">
          Log deposit
        </button>
      </form>
    </div>
  );
}
