import React from "react";

export default function VirtualCard({ card, onToggleFreeze }: { card: any; onToggleFreeze: () => void }) {
  return (
    <div className="border p-4 rounded">
      <div>**** **** **** {card.last4}</div>
      <div>Expires {card.expiry}</div>
      <button
        onClick={onToggleFreeze}
        className="mt-2 bg-yellow-500 text-white px-3 py-1 rounded"
      >
        {card.frozen ? "Unfreeze" : "Freeze"}
      </button>
    </div>
  );
}
