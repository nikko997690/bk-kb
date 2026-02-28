import { getCurrentUser } from "@/lib/session";
import prisma from "@/lib/prisma";

export default async function CardsPage({ searchParams }: { searchParams?: { impersonate?: string } }) {
  const user = await getCurrentUser(searchParams);
  if (!user) return <p>Please log in.</p>;
  const cards = await prisma.card.findMany({ where: { userId: user.id } });

  const handleApply = async (formData: FormData) => {
    'use server';
    const nickname = formData.get('nickname') as string;
    const cardNumber = Array.from({ length: 16 })
      .map(() => Math.floor(Math.random() * 10))
      .join('');
    const masked = '**** **** **** ' + cardNumber.slice(-4);
    await prisma.card.create({
      data: {
        userId: user.id,
        label: nickname,
        masked,
        network: 'VISA',
        expiry: '12/30',
        status: 'pending',
      },
    });
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-semibold">My Cards</h1>
      {cards.length === 0 ? (
        <p>You have no cards yet.</p>
      ) : (
        <ul className="space-y-4">
          {cards.map((c) => (
            <li key={c.id} className="border p-4 rounded">
              <div>{c.label || 'Virtual card'}</div>
              <div>{c.masked}</div>
              <div className="mt-2">
                {c.is_frozen ? (
                  <button
                    onClick={async () => {
                      await fetch('/api/card/toggle', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cardId: c.id }) });
                      window.location.reload();
                    }}
                    className="bg-green-500 text-white px-2 py-1 rounded text-xs"
                  >
                    Unfreeze
                  </button>
                ) : (
                  <button
                    onClick={async () => {
                      await fetch('/api/card/toggle', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cardId: c.id }) });
                      window.location.reload();
                    }}
                    className="bg-yellow-500 text-black px-2 py-1 rounded text-xs"
                  >
                    Freeze
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <form action={handleApply} className="space-y-4 max-w-md">
        <h2 className="text-xl font-semibold">Apply for a virtual card</h2>
        <div>
          <label className="block">Nickname</label>
          <input
            name="nickname"
            className="border px-2 py-1 w-full"
            required
          />
        </div>
        <div>
          <label className="block">Spending limit (optional)</label>
          <input
            name="limit"
            type="number"
            step="0.01"
            className="border px-2 py-1 w-full"
          />
        </div>
        <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded">
          Apply
        </button>
      </form>
    </div>
  );
}
