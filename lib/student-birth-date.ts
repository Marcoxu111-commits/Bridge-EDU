/** Return age from an ISO calendar date, or null for an invalid date. */
export function ageFromBirthDate(value: string, now = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const birth = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(birth.getTime()) || birth.toISOString().slice(0, 10) !== value) {
    return null;
  }
  const today = now.toISOString().slice(0, 10);
  if (value > today || birth.getUTCFullYear() < 1900) return null;
  return now.getUTCFullYear() - birth.getUTCFullYear()
    - Number(today.slice(5) < value.slice(5));
}
