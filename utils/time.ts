/**
 * Formats a duration in milliseconds to MM:SS
 */
export function formatDurationMs(ms: number): string {
  const totalSecs = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSecs / 60);
  const seconds = totalSecs % 60;
  
  const minStr = String(minutes).padStart(2, '0');
  const secStr = String(seconds).padStart(2, '0');
  
  return `${minStr}:${secStr}`;
}

/**
 * Formats a duration in seconds to MM:SS
 */
export function formatDurationSeconds(secs: number): string {
  const minutes = Math.floor(secs / 60);
  const seconds = secs % 60;
  
  const minStr = String(minutes).padStart(2, '0');
  const secStr = String(seconds).padStart(2, '0');
  
  return `${minStr}:${secStr}`;
}

/**
 * Formats a Date object or ISO string to a human-readable meeting date
 */
export function formatMeetingDate(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return 'Unknown Date';
  
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
