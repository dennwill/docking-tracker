import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-black">
      <div className="bg-zinc-900 rounded-xl shadow-lg p-10 flex flex-col items-center">
        <h1 className="text-4xl font-bold mb-6 text-white">Docking Tracker App</h1>
        <p className="mb-8 text-gray-600 text-center max-w-md">
          Manage and monitor your vessel docking operations efficiently.
        </p>
        <Link
          href="/auth/login"
          className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold text-lg hover:bg-blue-700 transition"
        >
          Log In
        </Link>
      </div>
    </main>
  );
}
