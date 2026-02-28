"use client";

import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/session";
import prisma from "@/lib/prisma";

export default function SupportPage({ searchParams }: { searchParams?: { impersonate?: string } }) {
  const [user, setUser] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    async function load() {
      // server call to get user
      const res = await fetch(`/api/auth/me?impersonate=${searchParams?.impersonate || ""}`);
      const u = await res.json();
      if (u?.id) setUser(u);
    }
    load();
  }, [searchParams]);

  useEffect(() => {
    if (!user) return;
    let interval = setInterval(async () => {
      const res = await fetch(`/api/support?userId=${user.id}`);
      const data = await res.json();
      setMessages(data);
    }, 2000);
    return () => clearInterval(interval);
  }, [user]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;
    await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, message: input }),
    });
    setInput("");
  };

  if (!user) return <p>Please log in.</p>;

  return (
    <div className="p-8 space-y-6 flex flex-col">
      <h1 className="text-2xl font-semibold">Support Chat</h1>
      <div className="space-y-2 max-w-md flex-grow overflow-auto">
        {messages.map((m) => (
          <div
            key={m.id}
            className={
              'p-2 rounded max-w-xs ' +
              (m.is_from_admin ? 'bg-gray-800 text-white self-start' : 'bg-blue-500 text-white self-end')
            }
          >
            <p className="text-sm">{m.message}</p>
            <p className="text-xs text-gray-400">
              {new Date(m.created_at).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
      <form onSubmit={handleSend} className="max-w-md">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full border p-2"
          rows={3}
          placeholder="Type your message"
        />
        <button type="submit" className="mt-2 bg-blue-500 text-white px-4 py-2 rounded">
          Send
        </button>
      </form>
    </div>
  );
}
