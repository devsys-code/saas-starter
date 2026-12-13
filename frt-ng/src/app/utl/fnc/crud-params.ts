import { cleanQueryParams, type BaseListParams } from '../../cor/http-types';

const DATE_FIELDS = ['created_at', 'updated_at', 'deleted_at'] as const;
const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseLocalDate(raw: string): { year: number; month: number; day: number } | null {
  const m = DATE_ONLY_RE.exec(raw.trim());
  if (!m) return null;
  return {
    year: Number(m[1]),
    month: Number(m[2]) - 1,
    day: Number(m[3]),
  };
}

function toLocalIsoWithOffset(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  const offsetMin = -date.getTimezoneOffset();
  const sign = offsetMin >= 0 ? '+' : '-';
  const absMin = Math.abs(offsetMin);
  const offH = pad(Math.floor(absMin / 60));
  const offM = pad(absMin % 60);
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${sign}${offH}:${offM}`;
}

function localDayStartIso(year: number, month: number, day: number): string {
  return toLocalIsoWithOffset(new Date(year, month, day, 0, 0, 0, 0));
}

export function normalizeCrudParams<TParams extends BaseListParams>(
  params: TParams,
): Record<string, string> {
  const query = { ...params } as Record<string, unknown>;
  if (
    (query['deleted_at'] ||
      query['deleted_at__gte'] ||
      query['deleted_at__lte'] ||
      query['deleted_at__lt']) &&
    (query['is_active'] === '' || query['is_active'] === undefined)
  ) {
    query['is_active'] = false;
  }

  for (const field of DATE_FIELDS) {
    const exact = query[field];
    if (typeof exact === 'string') {
      const parsed = parseLocalDate(exact);
      if (parsed) {
        delete query[field];
        query[`${field}__gte`] = localDayStartIso(parsed.year, parsed.month, parsed.day);
        query[`${field}__lt`] = localDayStartIso(parsed.year, parsed.month, parsed.day + 1);
      }
    }

    const gte = query[`${field}__gte`];
    if (typeof gte === 'string') {
      const parsed = parseLocalDate(gte);
      if (parsed) {
        query[`${field}__gte`] = localDayStartIso(parsed.year, parsed.month, parsed.day);
      }
    }

    const lte = query[`${field}__lte`];
    if (typeof lte === 'string') {
      const parsed = parseLocalDate(lte);
      if (parsed) {
        delete query[`${field}__lte`];
        query[`${field}__lt`] = localDayStartIso(parsed.year, parsed.month, parsed.day + 1);
      }
    }
  }

  return cleanQueryParams(query);
}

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

export function selectionFilterSignature<TParams extends BaseListParams>(params: TParams): string {
  return JSON.stringify(
    Object.entries(params)
      .filter(([k, v]) => k !== 'page' && k !== 'size' && k !== 'ordering' && k !== 'id' && v !== undefined && v !== '')
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}
