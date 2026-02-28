import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { useState } from "react";
import { sendEmail } from "@/lib/email";

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.isAdmin) redirect("/admin/login");

  const users = await prisma.user.findMany({
    include: { accounts: true },
    orderBy: { created_at: "desc" },
  });

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-2xl font-semibold">Registered users</h2>

      {users.length === 0 ? (
        <p>No users yet.</p>
      ) : (
        <table className="w-full table-auto border-collapse">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2 text-left">Name</th>
              <th className="p-2 text-left">Email</th>
              <th className="p-2 text-left">Balance (USD)</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const usdAcc = u.accounts.find((a) => a.currency === "USD");
              const bal = usdAcc?.balance.toFixed(2) || "0.00";
              return (
                <tr key={u.id} className="border-b">
                  <td className="p-2">{`${u.first_name} ${u.last_name}`}</td>
                  <td className="p-2">{u.email}</td>
                  <td className="p-2">${bal}</td>
                  <td className="p-2 space-x-2">
                    <AddFundsForm userId={u.id} />
                    <RemoveFundsForm userId={u.id} />
                    <SupportReplyForm userId={u.id} />
                    <a
                      href={`/dashboard?impersonate=${u.id}`}
                      className="bg-yellow-500 text-black px-2 py-1 rounded text-sm"
                    >
                      Impersonate
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

function AddFundsForm({ userId }: { userId: string }) {
  "use client";
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");

  async function handle(formData: FormData) {
    "use server";
    const uId = formData.get("userId") as string;
    const amt = parseFloat(formData.get("amount") as string);
    const curr = formData.get("currency") as string;
    if (!amt || !curr) return;
    const existing = await prisma.account.findFirst({
      where: { user_id: uId, currency: curr },
    });
    if (existing) {
      await prisma.account.update({
        where: { id: existing.id },
        data: {
          balance: { increment: amt },
        },
      });
      await prisma.transaction.create({
        data: {
          user_id: uId,
          amount: amt,
          currency: curr,
          transaction_type: 'ADMIN_CREDIT',
          status: 'completed',
        },
      });
    } else {
      const acc = await prisma.account.create({
        data: {
          user_id: uId,
          currency: curr,
          account_type: curr.toLowerCase(),
          balance: amt,
          account_number: crypto.randomUUID(),
        },
      });
      await prisma.transaction.create({
        data: {
          user_id: uId,
          account_id: acc.id,
          amount: amt,
          currency: curr,
          transaction_type: 'ADMIN_CREDIT',
          status: 'completed',
        },
      });
    }
  }

  return (
    <form action={handle} className="inline-block">
      <input type="hidden" name="userId" value={userId} />
      <select
        name="currency"
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        className="border px-1 py-0.5 mr-1"
      >
        {["USD", "BTC", "ETH", "USDT"].map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <input
        name="amount"
        type="number"
        step="0.01"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="border px-1 py-0.5 mr-1 w-20"
        placeholder="0.00"
      />
      <button
        type="submit"
        className="bg-green-500 text-white px-2 py-1 rounded text-sm"
      >
        +Funds
      </button>
    </form>
  );
}

function RemoveFundsForm({ userId }: { userId: string }) {
  "use client";
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");

  async function handle(formData: FormData) {
    "use server";
    const uId = formData.get("userId") as string;
    const amt = parseFloat(formData.get("amount") as string);
    const curr = formData.get("currency") as string;
    if (!amt || !curr) return;
    const existing = await prisma.account.findFirst({
      where: { user_id: uId, currency: curr },
    });
    if (existing) {
      await prisma.account.update({
        where: { id: existing.id },
        data: {
          balance: { decrement: amt },
        },
      });
      await prisma.transaction.create({
        data: {
          user_id: uId,
          amount: amt,
          currency: curr,
          transaction_type: 'ADMIN_DEBIT',
          status: 'completed',
        },
      });
    }
  }

  return (
    <form action={handle} className="inline-block">
      <input type="hidden" name="userId" value={userId} />
      <select
        name="currency"
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        className="border px-1 py-0.5 mr-1"
      >
        {["USD", "BTC", "ETH", "USDT"].map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <input
        name="amount"
        type="number"
        step="0.01"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="border px-1 py-0.5 mr-1 w-20"
        placeholder="0.00"
      />
      <button
        type="submit"
        className="bg-red-500 text-white px-2 py-1 rounded text-sm"
      >
        -Funds
      </button>
    </form>
  );
}

function SupportReplyForm({ userId }: { userId: string }) {
  "use client";
  const [text, setText] = useState("");

  async function handle(formData: FormData) {
    "use server";
    const uId = formData.get("userId") as string;
    const msg = formData.get("message") as string;
    await prisma.supportMessage.create({
      data: { user_id: uId, message: msg, is_from_admin: true },
    });
    const user = await prisma.user.findUnique({ where: { id: uId } });
    if (user) {
      await sendEmail({
        to: user.email,
        subject: "Support message from Space X. KB",
        text: msg,
      });
    }
  }

  return (
    <form action={handle} className="inline-block">
      <input type="hidden" name="userId" value={userId} />
      <input
        name="message"
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="border px-1 py-0.5 mr-1 w-40"
        placeholder="reply…"
      />
      <button
        type="submit"
        className="bg-blue-500 text-white px-2 py-1 rounded text-sm"
      >
        Reply
      </button>
    </form>
  );
}
