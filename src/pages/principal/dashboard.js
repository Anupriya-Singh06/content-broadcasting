import Link from 'next/link';
import { CheckSquare, List, LayoutDashboard, Clock, CheckCircle, XCircle, FileText, ArrowRight } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import withAuth from '@/components/layout/withAuth';
import StatCard from '@/components/ui/StatCard';
import ContentCard from '@/components/shared/ContentCard';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useDashboardStats, usePendingContent } from '@/hooks/useContent';
import { useAuth } from '@/context/AuthContext';

function PrincipalDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useDashboardStats('principal');
  const { data: pendingData, isLoading: pendingLoading } = usePendingContent({ page: 1, limit: 3 });

  const pendingItems = pendingData?.items || [];

  return (
    <AppLayout title="Principal Dashboard">
      <div className="mb-8">
        <p className="text-sm text-ink-400 font-medium mb-1">
          <LayoutDashboard size={13} className="inline mr-1.5 -mt-0.5" />
          Principal Dashboard
        </p>
        <h1 className="font-display text-2xl font-bold text-ink-900">
          Hello, {user?.name?.split(' ')[0]} 👋
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Content" value={stats?.total} icon={FileText} color="default" isLoading={statsLoading} />
        <StatCard label="Pending Review" value={stats?.pending} icon={Clock} color="amber" isLoading={statsLoading} />
        <StatCard label="Approved" value={stats?.approved} icon={CheckCircle} color="emerald" isLoading={statsLoading} />
        <StatCard label="Rejected" value={stats?.rejected} icon={XCircle} color="rose" isLoading={statsLoading} />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <Link
          href="/principal/pending"
          className="flex items-center gap-4 bg-amber-50 border border-amber-100 rounded-xl p-5 hover:bg-amber-100 transition-colors group"
        >
          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
            <CheckSquare size={18} className="text-amber-700" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-amber-900">Review Pending</p>
            <p className="text-sm text-amber-600">
              {stats?.pending ?? '…'} items awaiting approval
            </p>
          </div>
          <ArrowRight size={16} className="text-amber-400 group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          href="/principal/all-content"
          className="flex items-center gap-4 bg-white border border-ink-100 rounded-xl p-5 hover:shadow-card-hover transition-all group"
        >
          <div className="w-10 h-10 bg-ink-50 rounded-lg flex items-center justify-center">
            <List size={18} className="text-ink-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-ink-900">All Content</p>
            <p className="text-sm text-ink-400">Browse and filter all uploads</p>
          </div>
          <ArrowRight size={16} className="text-ink-300 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Pending preview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-ink-900">Needs Your Review</h2>
          <Link href="/principal/pending" className="text-sm text-ink-400 hover:text-ink-700 flex items-center gap-1">
            View all <ArrowRight size={13} />
          </Link>
        </div>

        {pendingLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => <CardSkeleton key={i} />)}
          </div>
        ) : pendingItems.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="All caught up!"
            description="There are no pending submissions waiting for review."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {pendingItems.map((item) => (
              <ContentCard key={item.id} content={item} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default withAuth(PrincipalDashboard, ['principal']);
