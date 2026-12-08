export function nowIso(): string {
  return new Date().toISOString();
}

export function addMinutes(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();
}

/** Start of the given day in Bangladesh time (UTC+6), as a Date. */
export function startOfDayBd(date: Date): Date {
  const shifted = new Date(date.getTime() + 6 * 3_600_000);
  shifted.setUTCHours(0, 0, 0, 0);
  return new Date(shifted.getTime() - 6 * 3_600_000);
}

/** YYYY-MM-DD in Bangladesh time. */
export function bdDateKey(date: Date): string {
  return new Date(date.getTime() + 6 * 3_600_000).toISOString().slice(0, 10);
}
