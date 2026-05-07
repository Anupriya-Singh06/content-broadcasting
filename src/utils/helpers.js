import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, isPast, isFuture, isWithinInterval } from 'date-fns';

// Merge Tailwind classes safely
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Format date for display
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return format(new Date(dateStr), 'MMM d, yyyy · h:mm a');
  } catch {
    return dateStr;
  }
}

// Determine schedule status from start/end times
export function getScheduleStatus(startTime, endTime) {
  if (!startTime || !endTime) return 'unknown';
  const start = new Date(startTime);
  const end = new Date(endTime);
  const now = new Date();

  if (isFuture(start)) return 'scheduled';
  if (isPast(end)) return 'expired';
  if (isWithinInterval(now, { start, end })) return 'active';
  return 'unknown';
}

// Human-readable schedule status label + colour
export const SCHEDULE_STATUS_MAP = {
  scheduled: { label: 'Scheduled', color: 'text-sky-600 bg-sky-50 border-sky-200' },
  active: { label: 'Live Now', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  expired: { label: 'Expired', color: 'text-ink-400 bg-ink-50 border-ink-200' },
  unknown: { label: 'Unknown', color: 'text-ink-400 bg-ink-50 border-ink-200' },
};

// Content status badge config
export const CONTENT_STATUS_MAP = {
  pending: { label: 'Pending', color: 'text-amber-700 bg-amber-50 border-amber-200' },
  approved: { label: 'Approved', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  rejected: { label: 'Rejected', color: 'text-rose-700 bg-rose-50 border-rose-200' },
};

// File size formatter
export function formatFileSize(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Validate file type and size
export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif'];
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function validateFile(file) {
  if (!file) return 'Please select a file.';
  if (!ALLOWED_FILE_TYPES.includes(file.type))
    return 'Only JPG, PNG, and GIF files are allowed.';
  if (file.size > MAX_FILE_SIZE) return 'File size must not exceed 10 MB.';
  return null;
}

// Truncate text
export function truncate(str, n = 80) {
  if (!str) return '';
  return str.length > n ? str.slice(0, n) + '…' : str;
}

// Debounce helper
export function debounce(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
