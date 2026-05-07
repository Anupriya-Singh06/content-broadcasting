import { useRouter } from 'next/router';
import Head from 'next/head';
import { Tv, Calendar, BookOpen, RefreshCw, Clock, Wifi } from 'lucide-react';
import { useLiveContent } from '@/hooks/useContent';
import { ScheduleBadge } from '@/components/ui/Badge';
import { formatDate, getScheduleStatus } from '@/utils/helpers';

const POLL_INTERVAL = parseInt(process.env.NEXT_PUBLIC_LIVE_POLL_INTERVAL || '30000', 10);

function LiveContentCard({ content }) {
  const scheduleStatus = getScheduleStatus(content.startTime, content.endTime);

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-shadow">
      {/* Image */}
      <div className="relative aspect-video bg-ink-100">
        {content.fileUrl && (
          <img
            src={content.fileUrl}
            alt={content.title}
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute top-3 right-3">
          <ScheduleBadge status={scheduleStatus} />
        </div>
      </div>

      {/* Info */}
      <div className="p-5">
        <span className="text-xs font-bold text-ink-400 uppercase tracking-widest">
          {content.subject}
        </span>
        <h2 className="font-display text-lg font-bold text-ink-900 mt-1 mb-2 leading-tight">
          {content.title}
        </h2>
        {content.description && (
          <p className="text-sm text-ink-500 mb-4 leading-relaxed">{content.description}</p>
        )}

        <div className="flex flex-col gap-1.5 text-xs text-ink-400 border-t border-ink-50 pt-3">
          <span className="flex items-center gap-1.5">
            <Calendar size={11} />
            From: {formatDate(content.startTime)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={11} />
            Until: {formatDate(content.endTime)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function LivePage() {
  const router = useRouter();
  const { teacherId } = router.query;

  const { data, isLoading, error, refetch } = useLiveContent(
    teacherId,
    POLL_INTERVAL
  );

  const items = data?.items || [];

  return (
    <>
      <Head>
        <title>Live Broadcast · EduBroadcast</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-ink-50 font-body">
        {/* Header */}
        <header className="bg-white border-b border-ink-100 sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-ink-900 rounded-lg flex items-center justify-center">
                <Tv size={15} className="text-white" />
              </div>
              <div>
                <span className="font-display font-bold text-ink-900">EduBroadcast</span>
                <span className="text-ink-300 mx-2">·</span>
                <span className="text-sm text-ink-400">Live Channel</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Live indicator */}
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-slow" />
                <span className="text-xs font-semibold text-emerald-700">LIVE</span>
              </div>

              <button
                onClick={refetch}
                className="p-2 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-ink-700 transition-colors"
                title="Refresh"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-10">
          {/* Loading */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="w-10 h-10 border-2 border-ink-900 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-ink-400 font-medium">Loading live content…</p>
            </div>
          )}

          {/* Error */}
          {error && !isLoading && (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center">
                <Wifi size={24} className="text-rose-400" />
              </div>
              <div className="text-center">
                <p className="font-display font-semibold text-ink-700 mb-1">Connection error</p>
                <p className="text-sm text-ink-400 mb-4">{error}</p>
                <button
                  onClick={refetch}
                  className="text-sm font-medium text-ink-700 underline hover:text-ink-900"
                >
                  Try refreshing
                </button>
              </div>
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !error && items.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="w-16 h-16 rounded-2xl bg-ink-100 flex items-center justify-center">
                <BookOpen size={28} className="text-ink-300" />
              </div>
              <div className="text-center">
                <h2 className="font-display font-semibold text-ink-700 mb-1">No content available</h2>
                <p className="text-sm text-ink-400">
                  There's no active broadcast right now. Check back later.
                </p>
              </div>
              <p className="text-xs text-ink-300 mt-4 flex items-center gap-1.5">
                <RefreshCw size={11} />
                Auto-refreshes every {POLL_INTERVAL / 1000}s
              </p>
            </div>
          )}

          {/* Content grid */}
          {!isLoading && !error && items.length > 0 && (
            <>
              <div className="mb-8">
                <h1 className="font-display text-2xl font-bold text-ink-900 mb-1">
                  Now Broadcasting
                </h1>
                <p className="text-sm text-ink-400">
                  {items.length} active lesson{items.length !== 1 ? 's' : ''} available
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((item) => (
                  <LiveContentCard key={item.id} content={item} />
                ))}
              </div>

              <p className="text-center text-xs text-ink-300 mt-10 flex items-center justify-center gap-1.5">
                <RefreshCw size={11} />
                Auto-refreshes every {POLL_INTERVAL / 1000} seconds
              </p>
            </>
          )}
        </main>
      </div>
    </>
  );
}
