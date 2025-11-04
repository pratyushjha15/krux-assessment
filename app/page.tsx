// app/page.tsx
import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-4xl font-bold">KRUX Finance Assessment</h1>
      <div className="flex gap-4 mt-8">
        <Link href="/customer-chat" className="px-4 py-2 bg-blue-500 text-white rounded">
          Customer Chat
        </Link>
        <Link href="/login" className="px-4 py-2 bg-gray-700 text-white rounded">
          Agent Login
        </Link>
      </div>
    </main>
  );
}