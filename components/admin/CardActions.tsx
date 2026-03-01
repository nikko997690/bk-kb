"use client";

export function ApproveCardForm({ cardId }: { cardId: string }) {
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

export function FreezeCardForm({ cardId, isFrozen }: { cardId: string; isFrozen: boolean }) {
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
