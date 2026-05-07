import { useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { FileText, Filter, Upload } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import withAuth from '@/components/layout/withAuth';
import ContentCard from '@/components/shared/ContentCard';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';
import Pagination from '@/components/shared/Pagination';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useMyContent } from '@/hooks/useContent';
import { cn } from '@/utils/helpers';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const PAGE_SIZE = 9;

function MyContentPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const params = useMemo(() => ({
    page,
    limit: PAGE_SIZE,
    ...(status && { status }),
  }), [page, status]);

  const { data, isLoading, error, refetch } = useMyContent(params);

  const handleStatusChange = useCallback((val) => {
    setStatus(val);
    setPage(1);
  }, []);

  const items = data?.items || [];
  const total = data?.total || 0;

  return (
    <AppLayout title="My Content">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 mb-1">My Content</h1>
          <p className="text-sm text-ink-400">Track the status of all your uploaded lessons.</p>
        </div>
        <Link href="/teacher/upload">
          <Button size="sm">
            <Upload size={14} />
            Upload New
          </Button>
        </Link>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 bg-ink-100 p-1 rounded-xl w-fit mb-6">
        {STATUS_TABS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => handleStatusChange(value)}
            className={cn(
              'px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
              status === value
                ? 'bg-white text-ink-900 shadow-sm'
                : 'text-ink-500 hover:text-ink-700'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Error state */}
      {error && !isLoading && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-6 text-center mb-6">
          <p className="text-rose-700 text-sm font-medium mb-3">{error}</p>
          <Button variant="secondary" size="sm" onClick={refetch}>Try again</Button>
        </div>
      )}

      {/* Content grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={status ? `No ${status} content` : 'No content yet'}
          description={
            status
              ? `You have no ${status} uploads at this time.`
              : 'Upload your first lesson to see it here.'
          }
          action={
            !status && (
              <Link href="/teacher/upload">
                <Button size="sm">
                  <Upload size={14} />
                  Upload Content
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {items.map((item) => (
              <ContentCard key={item.id} content={item} />
            ))}
          </div>
          <Pagination
            page={page}
            total={total}
            limit={PAGE_SIZE}
            onChange={setPage}
          />
        </>
      )}
    </AppLayout>
  );
}

export default withAuth(MyContentPage, ['teacher']);
