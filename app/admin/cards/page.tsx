import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ApproveCardForm, FreezeCardForm } from "@/components/admin/CardActions";

export default async function AdminCardsPage() {
  const session = await auth();
  if (!(session?.user as any)?.isAdmin) redirect("/admin/login");

  const cards = await prisma.card.findMany({ orderBy: { created_at: "desc" } });

  return (
    <div className="p-8 space-y-6 text-black bg-white min-h-screen">
      <h2 className="text-2xl font-semibold">Virtual Cards</h2>
      <table className="w-full table-auto border-collapse">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2 text-left">User</th>
            <th className="p-2 text-left">Label</th>
            <th className="p-2 text-left">Masked</th>
            <th className="p-2 text-left">Status</th>
            <th className="p-2 text-left">Actions</th>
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
