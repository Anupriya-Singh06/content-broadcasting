import Image from 'next/image';
import { Calendar, Clock, BookOpen, AlertCircle } from 'lucide-react';
import { StatusBadge, ScheduleBadge } from '@/components/ui/Badge';
import { formatDate, getScheduleStatus, truncate } from '@/utils/helpers';

export default function ContentCard({ content, actions }) {
  const scheduleStatus = getScheduleStatus(content.startTime, content.endTime);

  return (
    <div className="bg-white rounded-xl border border-ink-100 overflow-hidden hover:shadow-card-hover transition-shadow animate-fade-in">
      {/* Preview image */}
      <div className="relative h-40 bg-ink-100">
        {content.fileUrl ? (
          <img
            src={content.fileUrl}
            alt={content.title}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <BookOpen size={32} className="text-ink-300" />
          </div>
        )}
        {/* Status overlay */}
        <div className="absolute top-2 left-2 flex gap-1.5">
          <StatusBadge status={content.status} />
        </div>
        <div className="absolute top-2 right-2">
          <ScheduleBadge status={scheduleStatus} />
        </div>
      </div>

      {/* Card body */}
      <div className="p-4">
        <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide mb-1">
          {content.subject}
        </p>
        <h3 className="font-display font-semibold text-ink-900 mb-1 leading-snug">
          {content.title}
        </h3>
        <p className="text-sm text-ink-400 mb-3">
          {truncate(content.description, 80)}
        </p>

        {/* Times */}
        <div className="flex flex-col gap-1 text-xs text-ink-400 mb-3">
          <span className="flex items-center gap-1.5">
            <Calendar size={12} />
            Start: {formatDate(content.startTime)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={12} />
            End: {formatDate(content.endTime)}
          </span>
        </div>

        {/* Rejection reason */}
        {content.status === 'rejected' && content.rejectionReason && (
          <div className="flex items-start gap-2 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2 mb-3">
            <AlertCircle size={13} className="text-rose-500 shrink-0 mt-0.5" />
            <p className="text-xs text-rose-700">{content.rejectionReason}</p>
          </div>
        )}

        {/* Actions slot */}
        {actions && <div className="flex gap-2 pt-2 border-t border-ink-50">{actions}</div>}
      </div>
    </div>
  );
}
