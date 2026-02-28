import { getCurrentUser } from "@/lib/session";
import prisma from "@/lib/prisma";

export default async function TransferPage({ searchParams }: { searchParams?: { impersonate?: string } }) {
  const user = await getCurrentUser(searchParams);
  if (!user) return <p>Please log in.</p>;

  const handle = async (formData: FormData) => {
    'use server';
    const amt = parseFloat(formData.get('amount') as string);
    const to = formData.get('to') as string;
    if (!amt || !to) return;
    const acc = await prisma.account.findFirst({ where: { user_id: user.id, currency: 'USD' } });
    if (acc) {
      await prisma.transaction.create({
        data: { user_id: user.id, amount: amt, currency: 'USD', transaction_type: 'transfer', status: 'pending', recipient_info: { to } },
      });
    }
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-semibold">Transfer Funds</h1>
      <form action={handle} className="space-y-4 max-w-md">
        <div>
          <label className="block">Recipient Email</label>
          <input name="to" type="email" className="border px-2 py-1 w-full" required />
        </div>
        <div>
          <label className="block">Amount</label>
          <input name="amount" type="number" step="0.01" className="border px-2 py-1 w-full" required />
        </div>
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">Send</button>
      </form>
    </div>
  );
}