export function computePagination(
  count: number,
  page: number,
  size: number,
  dataLast?: number | null,
): { page: number; size: number; last: number; from: number; to: number } {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, size);
  const last = dataLast ?? Math.max(1, Math.ceil(count / safeSize));
  const from = count === 0 ? 0 : (safePage - 1) * safeSize + 1;
  const to = Math.min(count, safePage * safeSize);
  return { page: safePage, size: safeSize, last, from, to };
}
