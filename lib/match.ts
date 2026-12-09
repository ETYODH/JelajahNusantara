/** Normalise region names so "Bangka Belitung" matches "Kepulauan Bangka Belitung". */
export function normalizeRegion(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/^(kepulauan|kep)\s+/, "")
    .trim();
}

export function isSameRegion(a: string, b: string) {
  return normalizeRegion(a) === normalizeRegion(b);
}
