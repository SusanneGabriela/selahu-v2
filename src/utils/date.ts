/**
 * Returns a local (not UTC) YYYY-MM-DD key for a date.
 * Used to key daily logs and reflections so "today" always
 * matches the user's local calendar day.
 */
export function dateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}
