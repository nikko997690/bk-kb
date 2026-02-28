"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sendEmail } from "@/lib/email"; // not used client side, but NextJS will tree-shake

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    if (!form.first_name.trim() || !form.last_name.trim()) return "First and last name required";
    // simple email check
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) return "Invalid email";
    if (form.password.length < 8) return "Password must be at least 8 characters";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const v = validate();
    if (v) return setError(v);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        router.push("/auth/login?registered=1");
      }
    } catch (err) {
      setError("Network error");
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
        <h1 className="text-2xl font-bold mb-6 text-center">Register</h1>
        {error && <p className="text-red-600 mb-4 text-center">{error}</p>}
        <label className="block mb-4">
          <span className="text-sm">First Name</span>
          <input
            type="text"
            className="mt-1 block w-full border rounded px-3 py-2"
            value={form.first_name}
            onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            required
          />
        </label>
        <label className="block mb-4">
          <span className="text-sm">Last Name</span>
          <input
            type="text"
            className="mt-1 block w-full border rounded px-3 py-2"
            value={form.last_name}
            onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            required
          />
        </label>
        <label className="block mb-4">
          <span className="text-sm">Email</span>
          <input
            type="email"
            className="mt-1 block w-full border rounded px-3 py-2"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </label>
        <label className="block mb-6">
          <span className="text-sm">Password</span>
          <input
            type="password"
            className="mt-1 block w-full border rounded px-3 py-2"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className={`w-full py-2 font-semibold rounded ${submitting ? 'bg-gray-400 text-gray-700' : 'bg-yellow-500 text-black hover:bg-yellow-600'}`}
        >
          {submitting ? 'Creating…' : 'Create account'}
        </button>
      </form>
    </main>
  );
}
