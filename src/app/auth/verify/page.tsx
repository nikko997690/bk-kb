"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function VerifyPage() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token");
  const [status, setStatus] = useState<'idle'|'verifying'|'success'|'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) return;
    setStatus('verifying');
    fetch('/api/auth/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok || data?.success) {
          setStatus('success');
          setMessage('Email verified — redirecting to login...');
          setTimeout(() => router.push('/auth/login?verified=1'), 1400);
        } else {
          setStatus('error');
          setMessage(data?.error || 'Verification failed');
        }
      })
      .catch(() => {
        setStatus('error');
        setMessage('Network error');
      });
  }, [token, router]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md text-center">
        <h1 className="text-2xl font-bold mb-4">Verify Email</h1>
        {!token && <p className="text-sm text-gray-600">No token provided.</p>}
        {status === 'verifying' && <p>Verifying…</p>}
        {status === 'success' && <p className="text-green-600">{message}</p>}
        {status === 'error' && <p className="text-red-600">{message}</p>}
        <div className="mt-4">
          <a href="/auth/login" className="text-blue-600 hover:underline">Back to login</a>
        </div>
      </div>
    </main>
  );
}
