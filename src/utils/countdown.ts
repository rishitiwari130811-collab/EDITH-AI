/**
 * Calculates whole days remaining until target examination date.
 */
export function calculateDaysRemaining(targetDateStr: string, fromDate: Date = new Date()): number {
  if (!targetDateStr) return 0;
  
  const [year, month, day] = targetDateStr.split('-').map(Number);
  if (!year || !month || !day) return 0;

  const target = new Date(year, month - 1, day, 9, 0, 0); // 9:00 AM exam morning
  const current = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate(), 9, 0, 0);

  const diffMs = target.getTime() - current.getTime();
  const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(0, days);
}

/**
 * Validates whether string is in YYYY-MM-DD format and is a valid calendar date.
 */
export function isValidDateFormat(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  const d = new Date(year, month - 1, day);
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day;
}
