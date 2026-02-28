import React, { useEffect, useState } from "react";

export default function SupportChat({ userId }: { userId: string }) {
  const [msgs, setMsgs] = useState<any[]>([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    const iv = setInterval(async () => {
      const res = await fetch(`/api/support?userId=${userId}`);
      const data = await res.json();
      setMsgs(data);
    }, 2000);
    return () => clearInterval(iv);
  }, [userId]);

  const send = async () => {
    if (!input) return;
    await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, message: input }),
    });
    setInput("");
  };

  return (
    <div className="space-y-2">
      {msgs.map((m) => (
        <div key={m.id} className={m.is_from_admin ? "text-left" : "text-right"}>
          <span className="inline-block bg-gray-200 px-2 py-1 rounded">{m.message}</span>
        </div>
      ))}
      <div className="flex space-x-2">
        <input
          value={input}
          onChange={(e)=>setInput(e.target.value)}
          className="border px-2 py-1 flex-grow"
        />
        <button onClick={send} className="bg-blue-500 text-white px-3 py-1">Send</button>
      </div>
    </div>
  );
}