import { cn } from '@/utils/helpers';

const COLOR_MAP = {
  default: 'bg-ink-50 text-ink-700 border-ink-100',
  amber: 'bg-amber-50 text-amber-700 border-amber-100',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  rose: 'bg-rose-50 text-rose-700 border-rose-100',
  sky: 'bg-sky-50 text-sky-700 border-sky-100',
};

export default function StatCard({ label, value, icon: Icon, color = 'default', isLoading }) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-ink-100 p-6 animate-pulse">
        <div className="h-4 bg-ink-100 rounded w-24 mb-3" />
        <div className="h-8 bg-ink-100 rounded w-16" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-ink-100 p-6 hover:shadow-card-hover transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-ink-400 mb-1">{label}</p>
          <p className="text-3xl font-display font-bold text-ink-900">
            {value ?? '—'}
          </p>
        </div>
        {Icon && (
          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center border', COLOR_MAP[color])}>
            <Icon size={18} />
          </div>
        )}
      </div>
    </div>
  );
}
