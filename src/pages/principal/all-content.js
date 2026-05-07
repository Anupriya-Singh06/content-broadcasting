import { useState, useCallback, useMemo, useRef } from 'react';
import { Search, List } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import withAuth from '@/components/layout/withAuth';
import ContentCard from '@/components/shared/ContentCard';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';
import Pagination from '@/components/shared/Pagination';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { Input } from '@/components/ui/Form';
import { useAllContent } from '@/hooks/useContent';
import { cn, debounce } from '@/utils/helpers';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const PAGE_SIZE = 12;

function AllContentPage() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const params = useMemo(() => ({
    page,
    limit: PAGE_SIZE,
    ...(status && { status }),
    ...(search && { search }),
  }), [page, status, search]);

  const { data, isLoading, error, refetch } = useAllContent(params);

  const debouncedSearch = useRef(
    debounce((val) => { setSearch(val); setPage(1); }, 400)
  ).current;

  const handleStatusChange = useCallback((val) => {
    setStatus(val);
    setPage(1);
  }, []);

  const items = data?.items || [];
  const total = data?.total || 0;

  return (
    <AppLayout title="All Content">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-ink-900 mb-1">All Content</h1>
        <p className="text-sm text-ink-400">Browse and filter all uploaded content from teachers.</p>
      </div>

      {/* Filters bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <Input
            type="search"
            placeholder="Search title or subject…"
            className="pl-9"
            onChange={(e) => debouncedSearch(e.target.value)}
          />
        </div>

        {/* Status tabs */}
        <div className="flex gap-1 bg-ink-100 p-1 rounded-xl">
          {STATUS_TABS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => handleStatusChange(value)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
                status === value
                  ? 'bg-white text-ink-900 shadow-sm'
                  : 'text-ink-500 hover:text-ink-700'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {total > 0 && (
          <span className="text-sm text-ink-400 self-center">
            {total} result{total !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {error && !isLoading && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-6 text-center mb-6">
          <p className="text-rose-700 text-sm font-medium mb-3">{error}</p>
          <Button variant="secondary" size="sm" onClick={refetch}>Try again</Button>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={List}
          title="No content found"
          description={
            search || status
              ? 'Try adjusting your filters or search term.'
              : 'No content has been uploaded yet.'
          }
          action={
            (search || status) && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => { setStatus(''); setSearch(''); setPage(1); }}
              >
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
            {items.map((item) => (
              <ContentCard key={item.id} content={item} />
            ))}
          </div>
          <Pagination page={page} total={total} limit={PAGE_SIZE} onChange={setPage} />
        </>
      )}
    </AppLayout>
  );
}

export default withAuth(AllContentPage, ['principal']);
