import { CONTENT_STATUS_MAP, SCHEDULE_STATUS_MAP, cn } from '@/utils/helpers';
import { cn as cnUtil } from '@/utils/helpers';

export function StatusBadge({ status }) {
  const config = CONTENT_STATUS_MAP[status] || {
    label: status,
    color: 'text-ink-500 bg-ink-50 border-ink-200',
  };
  return (
    <span
      className={cnUtil(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border',
        config.color
      )}
    >
      {config.label}
    </span>
  );
}

export function ScheduleBadge({ status }) {
  const config = SCHEDULE_STATUS_MAP[status] || SCHEDULE_STATUS_MAP.unknown;
  return (
    <span
      className={cnUtil(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border',
        config.color
      )}
    >
      {status === 'active' && (
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-slow" />
      )}
      {config.label}
    </span>
  );
}
