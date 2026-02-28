import React, { useState } from "react";

export default function AddFundsModal({ onClose, onAdd }: { onClose: ()=>void; onAdd:(amt:number)=>void; }) {
  const [amt, setAmt] = useState("");
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded">
        <h2 className="text-xl mb-4">Add Funds</h2>
        <input
          type="number"
          value={amt}
          onChange={(e)=>setAmt(e.target.value)}
          className="border px-2 py-1 w-full mb-4"
        />
        <div className="flex justify-end space-x-2">
          <button onClick={onClose} className="px-3 py-1">Cancel</button>
          <button onClick={()=>onAdd(parseFloat(amt))} className="bg-green-500 text-white px-3 py-1">Add</button>
        </div>
      </div>
    </div>
  );
}