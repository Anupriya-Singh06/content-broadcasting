import Link from 'next/link';
import { Upload, FileText, Clock, CheckCircle, XCircle, LayoutDashboard, ArrowRight } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import withAuth from '@/components/layout/withAuth';
import StatCard from '@/components/ui/StatCard';
import ContentCard from '@/components/shared/ContentCard';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useDashboardStats, useMyContent } from '@/hooks/useContent';
import { useAuth } from '@/context/AuthContext';

function TeacherDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useDashboardStats('teacher');
  const { data: recentData, isLoading: recentLoading } = useMyContent({ page: 1, limit: 3 });

  const recentItems = recentData?.items || [];

  return (
    <AppLayout title="Dashboard">
      {/* Header */}
      <div className="mb-8">
        <p className="text-sm text-ink-400 font-medium mb-1">
          <LayoutDashboard size={13} className="inline mr-1.5 -mt-0.5" />
          Teacher Dashboard
        </p>
        <h1 className="font-display text-2xl font-bold text-ink-900">
          Good morning, {user?.name?.split(' ')[0]} 👋
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Uploaded"
          value={stats?.total}
          icon={FileText}
          color="default"
          isLoading={statsLoading}
        />
        <StatCard
          label="Pending"
          value={stats?.pending}
          icon={Clock}
          color="amber"
          isLoading={statsLoading}
        />
        <StatCard
          label="Approved"
          value={stats?.approved}
          icon={CheckCircle}
          color="emerald"
          isLoading={statsLoading}
        />
        <StatCard
          label="Rejected"
          value={stats?.rejected}
          icon={XCircle}
          color="rose"
          isLoading={statsLoading}
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <Link
          href="/teacher/upload"
          className="flex items-center gap-4 bg-ink-900 text-white rounded-xl p-5 hover:bg-ink-700 transition-colors group"
        >
          <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
            <Upload size={18} />
          </div>
          <div className="flex-1">
            <p className="font-semibold">Upload Content</p>
            <p className="text-sm text-white/60">Add new lesson material</p>
          </div>
          <ArrowRight size={16} className="text-white/40 group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          href="/teacher/my-content"
          className="flex items-center gap-4 bg-white border border-ink-100 rounded-xl p-5 hover:shadow-card-hover transition-all group"
        >
          <div className="w-10 h-10 bg-ink-50 rounded-lg flex items-center justify-center">
            <FileText size={18} className="text-ink-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-ink-900">My Content</p>
            <p className="text-sm text-ink-400">View all your uploads</p>
          </div>
          <ArrowRight size={16} className="text-ink-300 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Recent uploads */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-ink-900">Recent Uploads</h2>
          <Link href="/teacher/my-content" className="text-sm text-ink-400 hover:text-ink-700 flex items-center gap-1">
            View all <ArrowRight size={13} />
          </Link>
        </div>

        {recentLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => <CardSkeleton key={i} />)}
          </div>
        ) : recentItems.length === 0 ? (
          <EmptyState
            icon={Upload}
            title="No content yet"
            description="Upload your first lesson to get started."
            action={
              <Button size="sm">
                <Link href="/teacher/upload">Upload Now</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentItems.map((item) => (
              <ContentCard key={item.id} content={item} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default withAuth(TeacherDashboard, ['teacher']);
