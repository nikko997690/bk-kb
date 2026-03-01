import React, { useState } from "react";

export default function RemoveFundsModal({ onClose, onRemove }: { onClose: ()=>void; onRemove:(amt:number)=>void; }) {
  const [amt, setAmt] = useState("");
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded">
        <h2 className="text-xl mb-4 text-black">Remove Funds</h2>
        <input
          type="number"
          value={amt}
          onChange={(e)=>setAmt(e.target.value)}
          className="border border-gray-300 text-black px-2 py-1 w-full mb-4"
        />
        <div className="flex justify-end space-x-2">
          <button onClick={onClose} className="px-3 py-1 text-black">Cancel</button>
          <button onClick={()=>onRemove(parseFloat(amt))} className="bg-red-500 text-white px-3 py-1">Remove</button>
        </div>
      </div>
    </div>
  );
}
