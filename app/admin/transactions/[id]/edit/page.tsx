import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function EditTransactionPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.isAdmin) redirect("/admin/login");

  const tx = await prisma.transaction.findUnique({ where: { id: params.id } });
  if (!tx) return <p>Not found</p>;

  async function handle(formData: FormData) {
    'use server';
    const amount = parseFloat(formData.get('amount') as string);
    const status = formData.get('status') as string;
    const description = formData.get('description') as string;
    await prisma.transaction.update({
      where: { id: params.id },
      data: { amount, status, description },
    });
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-4">Edit Transaction</h1>
      <form action={handle} className="space-y-4 max-w-md">
        <div>
          <label className="block">Amount</label>
          <input
            name="amount"
            type="number"
            step="0.01"
            defaultValue={tx.amount.toString()}
            className="border px-2 py-1 w-full"
            required
          />
        </div>
        <div>
          <label className="block">Status</label>
          <select name="status" defaultValue={tx.status} className="border px-2 py-1 w-full">
            <option>pending</option>
            <option>completed</option>
            <option>failed</option>
          </select>
        </div>
        <div>
          <label className="block">Description</label>
          <input
            name="description"
            defaultValue={tx.description || ''}
            className="border px-2 py-1 w-full"
          />
        </div>
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
          Save
        </button>
      </form>
    </div>
  );
}
