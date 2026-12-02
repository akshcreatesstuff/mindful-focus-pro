/** A position in a list of this length that moves on once a day, at local midnight. */
export function dailyIndex(length: number, now = new Date()) {
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000;
  return day % length;
}
