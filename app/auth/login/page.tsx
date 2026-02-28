"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const registered = params.get("registered");
  const verified = params.get("verified");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError('Missing email or password');
      return;
    }
    setSubmitting(true);
    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
        callbackUrl: "/dashboard",
      });
      if (res?.error) {
        setError("Invalid credentials or unverified email");
      } else {
        router.push("/dashboard");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded shadow-md w-full max-w-md"
      >
        <h1 className="text-2xl font-bold mb-6 text-center">Log in</h1>
        {registered && (
          <p className="text-green-600 mb-4 text-center">
            Registration successful! Check your email for verification.
          </p>
        )}
        {verified && (
          <p className="text-green-600 mb-4 text-center">
            Email verified! You may now log in.
          </p>
        )}
        {error && <p className="text-red-600 mb-4 text-center">{error}</p>}
        <label className="block mb-4">
          <span className="text-sm">Email</span>
          <input
            type="email"
            className="mt-1 block w-full border rounded px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="block mb-6">
          <span className="text-sm">Password</span>
          <input
            type="password"
            className="mt-1 block w-full border rounded px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <button
          type="submit"
          disabled={submitting || !email || !password}
          className={`w-full py-2 font-semibold rounded ${submitting || !email || !password ? 'bg-gray-400 text-gray-700' : 'bg-yellow-500 text-black hover:bg-yellow-600'}`}
        >
          {submitting ? 'Signing in…' : 'Sign In'}
        </button>
        <p className="mt-4 text-center">
          <a
            href="/auth/register"
            className="text-blue-600 hover:underline"
          >
            Need an account?
          </a>
        </p>
      </form>
    </main>
  );
}
