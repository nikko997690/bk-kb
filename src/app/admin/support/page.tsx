"use client";

import { useEffect, useState } from "react";

export default function AdminSupportPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [reply, setReply] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/support')
      .then(r => r.json())
      .then(setMessages)
      .catch(() => setMessages([]));
  }, []);

  const sendReply = async () => {
    if (!selected || !reply) return;
    const res = await fetch('/api/admin/support', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ parentId: selected, message: reply }) });
    const data = await res.json();
    if (data?.success) {
      setReply('');
      // refresh
      fetch('/api/admin/support').then(r=>r.json()).then(setMessages);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Support Messages</h1>
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <div className="overflow-y-auto max-h-[60vh] bg-white/5 rounded p-4">
            {messages.map(m => (
              <div key={m.id} className={`p-3 rounded mb-2 ${selected===m.id? 'ring-2 ring-blue-400' : 'border border-white/5'}`} onClick={()=>setSelected(m.id)}>
                <div className="text-sm text-slate-400">{m.user?.email}</div>
                <div className="font-medium">{m.subject || 'Support request'}</div>
                <div className="text-sm text-slate-300">{m.message}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="bg-white/5 rounded p-4">
            <textarea className="w-full h-40 p-2 bg-transparent border rounded mb-2" value={reply} onChange={(e)=>setReply(e.target.value)} />
            <button className="bg-blue-600 text-white px-3 py-2 rounded" onClick={sendReply}>Send Reply</button>
          </div>
        </div>
      </div>
    </div>
  );
}
