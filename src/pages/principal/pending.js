import { useState, useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckSquare, CheckCircle, XCircle, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '@/components/layout/AppLayout';
import withAuth from '@/components/layout/withAuth';
import ContentCard from '@/components/shared/ContentCard';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Pagination from '@/components/shared/Pagination';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { FormField, Textarea } from '@/components/ui/Form';
import { usePendingContent } from '@/hooks/useContent';
import mockApi from '@/lib/mockApi';

const rejectSchema = z.object({
  reason: z.string().min(10, 'Please provide at least 10 characters').max(500, 'Max 500 characters'),
});

const PAGE_SIZE = 9;

function PendingApprovalPage() {
  const [page, setPage] = useState(1);
  const params = useMemo(() => ({ page, limit: PAGE_SIZE }), [page]);
  const { data, isLoading, error, refetch } = usePendingContent(params);

  // Approval state
  const [approvingId, setApprovingId] = useState(null);

  // Rejection modal state
  const [rejectModal, setRejectModal] = useState({ open: false, contentId: null });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(rejectSchema),
  });

  const handleApprove = useCallback(async (contentId) => {
    setApprovingId(contentId);
    try {
      await mockApi.approveContent(contentId);
      toast.success('Content approved!');
      refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to approve content.');
    } finally {
      setApprovingId(null);
    }
  }, [refetch]);

  const openRejectModal = useCallback((contentId) => {
    reset();
    setRejectModal({ open: true, contentId });
  }, [reset]);

  const handleReject = useCallback(async ({ reason }) => {
    try {
      await mockApi.rejectContent(rejectModal.contentId, reason);
      toast.success('Content rejected.');
      setRejectModal({ open: false, contentId: null });
      reset();
      refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to reject content.');
    }
  }, [rejectModal.contentId, reset, refetch]);

  const items = data?.items || [];
  const total = data?.total || 0;

  return (
    <AppLayout title="Pending Approval">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-ink-900 mb-1">Pending Approval</h1>
        <p className="text-sm text-ink-400">
          Review and act on content submitted by teachers.
          {total > 0 && <span className="ml-1 font-medium text-amber-700">{total} awaiting review.</span>}
        </p>
      </div>

      {error && !isLoading && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-6 text-center mb-6">
          <p className="text-rose-700 text-sm font-medium mb-3">{error}</p>
          <Button variant="secondary" size="sm" onClick={refetch}>Try again</Button>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="Nothing to review"
          description="All content has been reviewed. Check back later for new submissions."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {items.map((item) => (
              <ContentCard
                key={item.id}
                content={item}
                actions={
                  <>
                    <Button
                      variant="success"
                      size="sm"
                      className="flex-1"
                      isLoading={approvingId === item.id}
                      onClick={() => handleApprove(item.id)}
                    >
                      <CheckCircle size={14} />
                      Approve
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      className="flex-1"
                      onClick={() => openRejectModal(item.id)}
                    >
                      <XCircle size={14} />
                      Reject
                    </Button>
                  </>
                }
              />
            ))}
          </div>
          <Pagination page={page} total={total} limit={PAGE_SIZE} onChange={setPage} />
        </>
      )}

      {/* Reject Modal */}
      <Modal
        isOpen={rejectModal.open}
        onClose={() => { setRejectModal({ open: false, contentId: null }); reset(); }}
        title="Reject Content"
      >
        <p className="text-sm text-ink-500 mb-4">
          Please provide a reason for rejection. This will be shown to the teacher.
        </p>
        <form onSubmit={handleSubmit(handleReject)} noValidate className="space-y-4">
          <FormField label="Rejection Reason" error={errors.reason?.message} required>
            <Textarea
              placeholder="e.g. Content does not meet curriculum standards…"
              rows={4}
              error={errors.reason?.message}
              {...register('reason')}
            />
          </FormField>
          <div className="flex gap-3 pt-1">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => { setRejectModal({ open: false, contentId: null }); reset(); }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              className="flex-1"
              isLoading={isSubmitting}
            >
              Confirm Rejection
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}

export default withAuth(PendingApprovalPage, ['principal']);
