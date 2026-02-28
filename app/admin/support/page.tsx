"use client";

import { useEffect, useState } from "react";

export default function AdminSupportPage() {
  const [threads, setThreads] = useState<any[]>([]);
  const [replyMap, setReplyMap] = useState<Record<string,string>>({});

  useEffect(() => {
    const iv = setInterval(async () => {
      const res = await fetch(`/api/support`);
      const data = await res.json();
      setThreads(data);
    }, 2000);
    return () => clearInterval(iv);
  }, []);

  async function sendReply(userId: string, msg: string) {
    await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, message: msg, isFromAdmin: true }),
    });
  }

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-2xl font-semibold">Support messages</h2>
      {threads.length === 0 ? (
        <p>No messages yet.</p>
      ) : (
        <ul className="space-y-4 max-h-[60vh] overflow-auto">
          {threads.map((m) => (
            <li key={m.id} className="border p-4 rounded">
              <div>
                <strong>{m.is_from_admin ? "Admin" : "User"}:</strong>{" "}
                {m.message}
              </div>
              <div className="text-xs text-gray-500">
                {m.user_id ? `UserID: ${m.user_id}` : ""} -{' '}
                {new Date(m.created_at).toLocaleString()}
              </div>
              {!m.is_from_admin && (
                <div className="mt-2">
                  <textarea
                    className="w-full border p-1"
                    rows={2}
                    value={replyMap[m.user_id || ""] || ""}
                    onChange={(e) =>
                      setReplyMap((prev) => ({
                        ...prev,
                        [m.user_id || ""]: e.target.value,
                      }))
                    }
                  />
                  <button
                    className="mt-1 bg-blue-500 text-white px-3 py-1 rounded text-sm"
                    onClick={async () => {
                      const msg = replyMap[m.user_id || ""] || "";
                      if (!msg) return;
                      await sendReply(m.user_id || "", msg);
                      setReplyMap((p) => ({ ...p, [m.user_id || ""]: "" }));
                    }}
                  >
                    Reply
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
