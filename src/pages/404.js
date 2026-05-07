import Head from 'next/head';
import Link from 'next/link';
import { Tv } from 'lucide-react';

export default function NotFound() {
  return (
    <>
      <Head><title>404 · EduBroadcast</title></Head>
      <div className="min-h-screen bg-ink-50 flex flex-col items-center justify-center font-body px-6">
        <div className="w-14 h-14 bg-ink-900 rounded-2xl flex items-center justify-center mb-6">
          <Tv size={24} className="text-white" />
        </div>
        <h1 className="font-display text-5xl font-bold text-ink-900 mb-2">404</h1>
        <p className="text-ink-400 mb-6 text-center">
          This page doesn't exist or you don't have access to it.
        </p>
        <Link
          href="/"
          className="px-5 py-2.5 bg-ink-900 text-white rounded-lg text-sm font-medium hover:bg-ink-700 transition-colors"
        >
          Go home
        </Link>
      </div>
    </>
  );
}
