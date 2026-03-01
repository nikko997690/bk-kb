import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-black bg-white">
      <h1 className="text-4xl font-bold mb-4">Space X. KB Private Bank</h1>
      <p className="mb-6 text-lg">Welcome to the demo banking application.</p>
      <div className="space-x-4">
        <Link href="/auth/login" className="bg-blue-500 text-white px-4 py-2 rounded">
          Log in
        </Link>
        <Link href="/auth/register" className="bg-green-500 text-white px-4 py-2 rounded">
          Register
        </Link>
      </div>
    </div>
  );
}
