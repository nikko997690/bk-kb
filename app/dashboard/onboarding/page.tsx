import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import prisma from "@/lib/prisma";

export default async function OnboardingPage({ searchParams }: { searchParams?: { impersonate?: string } }) {
  const user = await getCurrentUser(searchParams);
  if (!user) redirect("/auth/login");
  if (user.onboarded) redirect("/dashboard");

  const handleSubmit = async (formData: FormData) => {
    'use server';
    const first = formData.get('first_name') as string;
    const last = formData.get('last_name') as string;
    const phone = formData.get('phone') as string;
    await prisma.user.update({
      where: { id: user.id },
      data: { first_name: first, last_name: last, phone, onboarded: true },
    });
  };

  return (
    <div className="p-8 max-w-md mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Welcome to your dashboard</h1>
      <p>Please complete your profile to get started.</p>
      <form action={handleSubmit} className="space-y-4 mt-6">
        <div>
          <label className="block">First name</label>
          <input name="first_name" defaultValue={user.first_name} className="border px-2 py-1 w-full" required />
        </div>
        <div>
          <label className="block">Last name</label>
          <input name="last_name" defaultValue={user.last_name} className="border px-2 py-1 w-full" required />
        </div>
        <div>
          <label className="block">Phone (optional)</label>
          <input name="phone" defaultValue={user.phone || ''} className="border px-2 py-1 w-full" />
        </div>
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">Save and continue</button>
      </form>
    </div>
  );
}