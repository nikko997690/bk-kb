import React from 'react';

export default function TransactionApproval({ transaction, onApprove, onReject }: { transaction: any; onApprove: () => void; onReject: () => void }) {
  return (
    <div className="border p-4 rounded mb-2 bg-white">
      <div>#{transaction.id} - {transaction.type} - ${transaction.amount}</div>
      <div className="mt-2">
        <button onClick={onApprove} className="bg-green-500 text-white px-2 py-1 mr-2">Approve</button>
        <button onClick={onReject} className="bg-red-500 text-white px-2 py-1">Reject</button>
      </div>
    </div>
  );
}
