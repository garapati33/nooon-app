/**
 * This function returns a normalized date by removing the hours
 * @param date - The date to normalize. Usually a UTC date from the database.
 */

export function normalizeDate(date: Date | undefined): Date | undefined {
  if (!date) return undefined;

  const normalizedDate = new Date(date);
  normalizedDate.setUTCHours(0, 0, 0, 0);

  return normalizedDate;
}
