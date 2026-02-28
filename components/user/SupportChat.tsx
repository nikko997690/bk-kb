import React, { useState } from "react";

export default function SupportChatUser({ messages, onSend }: { messages: any[]; onSend: (msg: string) => void }) {
  const [input, setInput] = useState("");
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-2 p-2">
        {messages.map((m, idx) => (
          <div key={idx} className={`p-2 rounded ${m.from === "admin" ? "bg-gray-200 self-start" : "bg-blue-200 self-end"}`}>
            {m.content}
          </div>
        ))}
      </div>
      <div className="p-2 flex space-x-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="border flex-1 px-2 py-1"
        />
        <button onClick={() => { onSend(input); setInput(""); }} className="bg-blue-500 text-white px-4 rounded">
          Send
        </button>
      </div>
    </div>
  );
}
