import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { useState } from "react";

export default async function AdminCardsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.isAdmin) redirect("/admin/login");

  const cards = await prisma.card.findMany({ orderBy: { created_at: "desc" } });

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-2xl font-semibold">Virtual Cards</h2>
      <table className="w-full table-auto border-collapse">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2">User</th>
            <th className="p-2">Label</th>
            <th className="p-2">Masked</th>
            <th className="p-2">Status</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {cards.map((c) => (
            <tr key={c.id} className="border-b">
              <td className="p-2">{c.userId}</td>
              <td className="p-2">{c.label}</td>
              <td className="p-2">{c.masked}</td>
              <td className="p-2">{c.status}</td>
              <td className="p-2 space-x-1">
                {c.status === "pending" && <ApproveCardForm cardId={c.id} />}
                <FreezeCardForm cardId={c.id} isFrozen={c.is_frozen} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ApproveCardForm({ cardId }: { cardId: string }) {
  "use client";
  const handle = async () => {
    await fetch("/api/admin/card/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardId }),
    });
    window.location.reload();
  };
  return (
    <button onClick={handle} className="bg-green-500 text-white px-2 py-1 rounded text-xs">
      Approve
    </button>
  );
}

function FreezeCardForm({ cardId, isFrozen }: { cardId: string; isFrozen: boolean }) {
  "use client";
  const handle = async () => {
    await fetch("/api/admin/card/freeze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardId, freeze: !isFrozen }),
    });
    window.location.reload();
  };
  return (
    <button onClick={handle} className="bg-yellow-500 text-black px-2 py-1 rounded text-xs">
      {isFrozen ? "Unfreeze" : "Freeze"}
    </button>
  );
}
