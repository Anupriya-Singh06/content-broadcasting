import { cn } from '@/utils/helpers';

export default function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 px-4 text-center', className)}>
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-ink-50 flex items-center justify-center mb-4">
          <Icon size={28} className="text-ink-300" />
        </div>
      )}
      <h3 className="font-display text-base font-semibold text-ink-700 mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-ink-400 max-w-xs mb-4">{description}</p>
      )}
      {action}
    </div>
  );
}
