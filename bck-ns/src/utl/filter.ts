import { BadRequestException, type PipeTransform } from '@nestjs/common';
import { validate as isUuid } from 'uuid';

export interface GenericFilterConfig {
  stringFields?: readonly string[];
  exactFields?: readonly string[];
  enumFields?: Record<string, readonly string[]>;
  boolFields?: readonly string[];
  numberFields?: readonly string[];
  dateFields?: readonly string[];
  uuidFields?: readonly string[];
  searchTextFields?: readonly string[];
  searchExactFields?: readonly string[];
  searchEnumFields?: Record<string, readonly string[]>;
  searchUuidFields?: readonly string[];
  orderingFields?: readonly string[];
  defaultOrdering?: string;
}

function cleanQueryString(value: string, field = 'query'): string {
  if (value.includes('\u0000')) {
    throw new BadRequestException(`${field} contains invalid NUL characters`);
  }
  return value;
}

function rejectArrayParam(value: unknown, field: string): void {
  if (Array.isArray(value)) {
    throw new BadRequestException(`${field}: repeated query parameter is not allowed`);
  }
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function parseBool(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value;
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
  if (normalized === 'false' || normalized === '0' || normalized === 'no') return false;
  return undefined;
}

export interface DetailQuery {
  isActive?: boolean;
}

export class DetailQueryPipe implements PipeTransform<Record<string, unknown>, DetailQuery> {
  transform(query: Record<string, unknown>): DetailQuery {
    const keys = Object.keys(query ?? {});
    const unknown = keys.filter((key) => key !== 'is_active');
    if (unknown.length > 0) {
      throw new BadRequestException(`Unknown query parameter: ${unknown.join(', ')}`);
    }

    const raw = query?.is_active;
    rejectArrayParam(raw, 'is_active');
    if (raw === undefined || raw === '') {
      return {};
    }
    if (typeof raw === 'string') {
      cleanQueryString(raw, 'is_active');
    }
    const parsed = parseBool(raw);
    if (parsed === undefined) {
      throw new BadRequestException('is_active: invalid boolean');
    }
    return { isActive: parsed };
  }
}

export function getAllowedQueryParams(config: GenericFilterConfig): Set<string> {
  const allowed = new Set<string>(['page', 'size', 'ordering', 'search']);
  for (const field of config.uuidFields ?? ['id']) allowed.add(field);
  for (const field of config.boolFields ?? []) allowed.add(field);
  for (const field of config.exactFields ?? []) allowed.add(field);
  for (const field of config.stringFields ?? []) {
    allowed.add(field);
    allowed.add(`${field}__exact`);
    allowed.add(`${field}__startswith`);
    allowed.add(`${field}__endswith`);
    allowed.add(`${field}__contains`);
    allowed.add(`${field}__icontains`);
  }
  for (const field of config.numberFields ?? []) {
    allowed.add(field);
    allowed.add(`${field}__range`);
    allowed.add(`${field}__gte`);
    allowed.add(`${field}__lte`);
    allowed.add(`${field}__gt`);
    allowed.add(`${field}__lt`);
  }
  for (const field of config.dateFields ?? []) {
    allowed.add(field);
    allowed.add(`${field}__date`);
    allowed.add(`${field}__range`);
    allowed.add(`${field}__gte`);
    allowed.add(`${field}__lte`);
    allowed.add(`${field}__gt`);
    allowed.add(`${field}__lt`);
    allowed.add(`${field}__from`);
    allowed.add(`${field}__to`);
  }
  return allowed;
}

function parseDateFilter(raw: string, op: string, field: string): Record<string, unknown> {
  const trimmed = cleanQueryString(raw, field).trim();
  const hasTime = trimmed.includes('T') || trimmed.includes(' ') || trimmed.includes(':');
  if (hasTime) {
    const dt = new Date(trimmed);
    if (Number.isNaN(dt.getTime())) {
      throw new BadRequestException(`${field}: invalid datetime`);
    }
    if (op === 'exact') return { equals: dt };
    if (op === 'gte' || op === 'from') return { gte: dt };
    if (op === 'lte' || op === 'to') return { lte: dt };
    if (op === 'gt') return { gt: dt };
    if (op === 'lt') return { lt: dt };
    throw new BadRequestException(`${field}: invalid date operator`);
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    throw new BadRequestException(`${field}: invalid date format`);
  }
  const start = new Date(`${trimmed}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime()) || start.toISOString().slice(0, 10) !== trimmed) {
    throw new BadRequestException(`${field}: invalid calendar date`);
  }
  const end = new Date(`${trimmed}T23:59:59.999Z`);
  if (op === 'exact') return { gte: start, lte: end };
  if (op === 'gte' || op === 'from') return { gte: start };
  if (op === 'lte' || op === 'to') return { lte: end };
  if (op === 'gt') return { gt: end };
  if (op === 'lt') return { lt: start };
  throw new BadRequestException(`${field}: invalid date operator`);
}

export function buildGenericPrismaWhere(params: Record<string, unknown>, config: GenericFilterConfig): Record<string, unknown> {
  const allowed = getAllowedQueryParams(config);
  const unknown = Object.keys(params).filter((key) => !allowed.has(key));
  if (unknown.length > 0) {
    throw new BadRequestException(`Unknown query parameter: ${unknown.join(', ')}`);
  }

  const where: Record<string, unknown> = {};

  for (const field of config.uuidFields ?? ['id']) {
    const raw = params[field];
    if (Array.isArray(raw)) {
      const items = raw.map((v) => cleanQueryString(String(v), field).trim()).filter(Boolean);
      const invalid = items.some((v) => !isUuid(v));
      if (invalid || items.length === 0) {
        throw new BadRequestException(`${field}: invalid UUID`);
      }
      if (items.length === 1) where[field] = items[0];
      else where[field] = { in: items };
    } else if (typeof raw === 'string' && raw !== '') {
      const items = cleanQueryString(raw, field).split(',').map((v) => v.trim()).filter(Boolean);
      const invalid = items.some((v) => !isUuid(v));
      if (invalid || items.length === 0) {
        throw new BadRequestException(`${field}: invalid UUID`);
      }
      if (items.length === 1) where[field] = items[0];
      else where[field] = { in: items };
    }
  }

  for (const field of config.boolFields ?? []) {
    const raw = params[field];
    rejectArrayParam(raw, field);
    if (raw !== undefined && raw !== '') {
      if (typeof raw === 'string') cleanQueryString(raw, field);
      const parsed = parseBool(raw);
      if (parsed === undefined) {
        throw new BadRequestException(`${field}: invalid boolean`);
      }
      where[field] = parsed;
    }
  }

  for (const field of config.exactFields ?? []) {
    const raw = params[field];
    rejectArrayParam(raw, field);
    if (typeof raw === 'string' && raw !== '') {
      const values = cleanQueryString(raw, field).split(',').map((v) => v.trim()).filter(Boolean);
      const allowedEnum = config.enumFields?.[field];
      if (allowedEnum) {
        const invalid = values.filter((v) => !allowedEnum.includes(v));
        if (invalid.length > 0) {
          throw new BadRequestException(`${field}: invalid value (${invalid.join(', ')})`);
        }
      }
      if (values.length === 1) where[field] = values[0];
      else if (values.length > 1) where[field] = { in: values };
    }
  }

  for (const field of config.stringFields ?? []) {
    const exact = params[`${field}__exact`];
    const startswith = params[`${field}__startswith`];
    const endswith = params[`${field}__endswith`];
    const containsParam = params[`${field}__contains`];
    const icontainsParam = params[`${field}__icontains`];
    const plainParam = params[field];

    rejectArrayParam(exact, `${field}__exact`);
    rejectArrayParam(startswith, `${field}__startswith`);
    rejectArrayParam(endswith, `${field}__endswith`);
    rejectArrayParam(containsParam, `${field}__contains`);
    rejectArrayParam(icontainsParam, `${field}__icontains`);
    rejectArrayParam(plainParam, field);

    const contains = containsParam ?? icontainsParam ?? plainParam;
    if (typeof exact === 'string' && exact !== '') {
      where[field] = { equals: escapeLike(cleanQueryString(exact, `${field}__exact`).trim()), mode: 'insensitive' };
    } else if (typeof startswith === 'string' && startswith !== '') {
      where[field] = { startsWith: escapeLike(cleanQueryString(startswith, `${field}__startswith`).trim()), mode: 'insensitive' };
    } else if (typeof endswith === 'string' && endswith !== '') {
      where[field] = { endsWith: escapeLike(cleanQueryString(endswith, `${field}__endswith`).trim()), mode: 'insensitive' };
    } else if (typeof contains === 'string' && contains !== '') {
      where[field] = { contains: escapeLike(cleanQueryString(contains, field).trim()), mode: 'insensitive' };
    }
  }

  for (const field of config.numberFields ?? []) {
    const numFilter: Record<string, number> = {};
    const exactVal = params[field];
    rejectArrayParam(exactVal, field);
    if ((typeof exactVal === 'string' || typeof exactVal === 'number') && exactVal !== '') {
      const cleaned = cleanQueryString(String(exactVal), field);
      if (!Number.isNaN(Number(cleaned))) numFilter.equals = Number(cleaned);
    }
    const rangeVal = params[`${field}__range`];
    rejectArrayParam(rangeVal, `${field}__range`);
    if (typeof rangeVal === 'string' && rangeVal !== '') {
      const parts = cleanQueryString(rangeVal, `${field}__range`).split(',').map((p) => Number(p.trim()));
      if (parts.length === 2 && parts.every((n) => !Number.isNaN(n))) {
        numFilter.gte = parts[0];
        numFilter.lte = parts[1];
      }
    }
    for (const op of ['gte', 'lte', 'gt', 'lt'] as const) {
      const val = params[`${field}__${op}`];
      rejectArrayParam(val, `${field}__${op}`);
      if ((typeof val === 'string' || typeof val === 'number') && val !== '') {
        const cleaned = cleanQueryString(String(val), `${field}__${op}`);
        if (!Number.isNaN(Number(cleaned))) numFilter[op] = Number(cleaned);
      }
    }
    if (Object.keys(numFilter).length > 0) where[field] = numFilter;
  }

  for (const field of config.dateFields ?? []) {
    const dateFilter: Record<string, unknown> = {};
    rejectArrayParam(params[field], field);
    rejectArrayParam(params[`${field}__date`], `${field}__date`);
    const exactVal = params[field] ?? params[`${field}__date`];
    if (typeof exactVal === 'string' && exactVal !== '') {
      Object.assign(dateFilter, parseDateFilter(exactVal, 'exact', field));
    }
    const rangeVal = params[`${field}__range`];
    rejectArrayParam(rangeVal, `${field}__range`);
    if (typeof rangeVal === 'string' && rangeVal !== '') {
      const parts = cleanQueryString(rangeVal, `${field}__range`).split(',').map((p) => p.trim());
      if (parts.length !== 2 || !parts[0] || !parts[1]) {
        throw new BadRequestException(`${field}__range: invalid date range`);
      }
      Object.assign(dateFilter, parseDateFilter(parts[0], 'gte', field));
      Object.assign(dateFilter, parseDateFilter(parts[1], 'lte', field));
    }
    for (const op of ['gte', 'lte', 'gt', 'lt', 'from', 'to'] as const) {
      const val = params[`${field}__${op}`];
      rejectArrayParam(val, `${field}__${op}`);
      if (typeof val === 'string' && val !== '') {
        Object.assign(dateFilter, parseDateFilter(val, op, field));
      }
    }
    if (Object.keys(dateFilter).length > 0) where[field] = dateFilter;
  }

  const rawSearch = params.search;
  rejectArrayParam(rawSearch, 'search');
  if (typeof rawSearch === 'string') {
    const search = cleanQueryString(rawSearch, 'search').trim();
    if (search) {
      const orClauses: Array<Record<string, unknown>> = [];
      for (const field of config.searchTextFields ?? []) {
        orClauses.push({ [field]: { contains: escapeLike(search), mode: 'insensitive' } });
      }
      for (const field of config.searchExactFields ?? []) {
        orClauses.push({ [field]: { equals: search } });
      }
      for (const [field, allowedValues] of Object.entries(config.searchEnumFields ?? {})) {
        if (allowedValues.includes(search)) {
          orClauses.push({ [field]: { equals: search } });
        }
      }
      if (isUuid(search)) {
        for (const field of config.searchUuidFields ?? ['id']) {
          orClauses.push({ [field]: search });
        }
      }
      if (orClauses.length > 0) where.OR = orClauses;
    }
  }

  return where;
}

export function buildGenericPrismaOrderBy(orderingParam: unknown, config: GenericFilterConfig): Array<Record<string, 'asc' | 'desc'>> {
  rejectArrayParam(orderingParam, 'ordering');
  const allowed = new Set(config.orderingFields ?? []);
  const orderBy: Array<Record<string, 'asc' | 'desc'>> = [];

  if (typeof orderingParam === 'string' && orderingParam.trim()) {
    const cleaned = cleanQueryString(orderingParam, 'ordering');
    for (const raw of cleaned.split(',')) {
      const field = raw.trim();
      if (!field) continue;
      const desc = field.startsWith('-');
      const clean = desc ? field.slice(1) : field;
      if (!allowed.has(clean)) {
        throw new BadRequestException(`ordering: invalid field '${clean}'`);
      }
      orderBy.push({ [clean]: desc ? 'desc' : 'asc' });
    }
  }

  if (orderBy.length === 0 && config.defaultOrdering) {
    const desc = config.defaultOrdering.startsWith('-');
    const clean = config.defaultOrdering.replace(/^-/, '');
    if (allowed.has(clean)) orderBy.push({ [clean]: desc ? 'desc' : 'asc' });
  }

  return orderBy;
}
