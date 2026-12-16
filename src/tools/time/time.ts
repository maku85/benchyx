/**
 * Heuristic to detect if a number is seconds or milliseconds.
 * Threshold: 30,000,000,000 (roughly Jan 1st, 2919 in seconds)
 */
export const SECONDS_THRESHOLD = 30000000000;

export function parseDate(input: string): Date | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Try parsing as a number
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    const num = parseFloat(trimmed);
    if (num < SECONDS_THRESHOLD) {
      return new Date(num * 1000);
    }
    return new Date(num);
  }

  // Try parsing as a date string
  const date = new Date(trimmed);
  if (!Number.isNaN(date.getTime())) {
    return date;
  }

  return null;
}

export function getRelativeTime(date: Date): string {
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  const absDiff = Math.abs(diff);
  const isFuture = diff > 0;

  const seconds = Math.floor(absDiff / 1000);
  if (seconds < 60) return isFuture ? "in a few seconds" : "a few seconds ago";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return isFuture ? `in ${minutes}m` : `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return isFuture ? `in ${hours}h` : `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return isFuture ? `in ${days}d` : `${days}d ago`;

  const months = Math.floor(days / 30);
  if (months < 12) return isFuture ? `in ${months}mo` : `${months}mo ago`;

  const years = Math.floor(months / 12);
  return isFuture ? `in ${years}y` : `${years}y ago`;
}
