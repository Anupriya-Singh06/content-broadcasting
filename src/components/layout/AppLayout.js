import Head from 'next/head';
import Sidebar from './Sidebar';

export default function AppLayout({ children, title = 'EduBroadcast' }) {
  return (
    <>
      <Head>
        <title>{title} · EduBroadcast</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="flex min-h-screen bg-ink-50 font-body">
        <Sidebar />

        {/* Main content area */}
        <main className="flex-1 md:ml-64 min-h-screen">
          <div className="max-w-6xl mx-auto px-6 py-8">
            {children}
          </div>
        </main>
      </div>
    </>
  );
}
