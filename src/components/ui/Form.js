import { cn } from '@/utils/helpers';

export function FormField({ label, error, required, children, hint }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-ink-700">
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-ink-400">{hint}</p>}
      {error && <p className="text-xs text-rose-600 flex items-center gap-1">{error}</p>}
    </div>
  );
}

export function Input({ className, error, ...props }) {
  return (
    <input
      className={cn(
        'w-full rounded-lg border px-3 py-2.5 text-sm text-ink-900',
        'placeholder:text-ink-300 bg-white',
        'focus:outline-none focus:ring-2 focus:ring-ink-900 focus:border-transparent',
        'transition-all duration-150',
        error
          ? 'border-rose-400 focus:ring-rose-400'
          : 'border-ink-200 hover:border-ink-300',
        className
      )}
      {...props}
    />
  );
}

export function Textarea({ className, error, rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      className={cn(
        'w-full rounded-lg border px-3 py-2.5 text-sm text-ink-900 resize-none',
        'placeholder:text-ink-300 bg-white',
        'focus:outline-none focus:ring-2 focus:ring-ink-900 focus:border-transparent',
        'transition-all duration-150',
        error
          ? 'border-rose-400 focus:ring-rose-400'
          : 'border-ink-200 hover:border-ink-300',
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, error, children, ...props }) {
  return (
    <select
      className={cn(
        'w-full rounded-lg border px-3 py-2.5 text-sm text-ink-900 bg-white',
        'focus:outline-none focus:ring-2 focus:ring-ink-900 focus:border-transparent',
        'transition-all duration-150',
        error
          ? 'border-rose-400 focus:ring-rose-400'
          : 'border-ink-200 hover:border-ink-300',
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
