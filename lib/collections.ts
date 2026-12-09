/**
 * Small, dependency-free helpers to curate the large culture dataset.
 */

/** Pick `count` items spread evenly across the list (keeps ordering). */
export function pickSpread<T>(items: T[], count: number): T[] {
  if (count <= 0 || items.length === 0) return [];
  if (items.length <= count) return [...items];
  if (count === 1) return [items[Math.floor((items.length - 1) / 2)]];

  const step = (items.length - 1) / (count - 1);
  const picked = new Map<number, T>();

  for (let i = 0; i < count; i += 1) {
    const index = Math.round(i * step);
    picked.set(index, items[index]);
  }

  return [...picked.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, item]) => item);
}

/** Pick one item per unique key, spread evenly across the result. */
export function pickSpreadBy<T>(
  items: T[],
  count: number,
  keyOf: (item: T) => string,
): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];

  for (const item of items) {
    const key = keyOf(item);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }

  return pickSpread(unique, count);
}

/** Count occurrences of each value produced by `keyOf`. */
export function countBy<T>(items: T[], keyOf: (item: T) => string) {
  const counts = new Map<string, number>();
  for (const item of items) {
    const key = keyOf(item);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

/** Sorted [value, count] pairs, descending by count then alphabetically. */
export function topEntries(counts: Map<string, number>, limit?: number) {
  const entries = [...counts.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "id"),
  );
  return typeof limit === "number" ? entries.slice(0, limit) : entries;
}
