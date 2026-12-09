export interface StringFilterCondition {
  startsWith?: string;
  endsWith?: string;
  contains?: string;
  mode: 'insensitive';
}

export interface FilterConfig {
  idFields?: readonly string[];
  stringFields?: readonly string[];
  exactFields?: readonly string[];
  numberFields?: readonly string[];
  dateFields?: readonly string[];
}

/** Builds a Prisma equality or `{ in }` filter from single or comma-separated UUIDs. */
export const buildIdFilter = (
  value?: string | string[],
): string | { in: string[] } | undefined => {
  if (!value) return undefined;
  const list = Array.isArray(value)
    ? value
    : value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
  if (list.length === 0) return undefined;
  return list.length === 1 ? list[0] : { in: list };
};

/** Builds case-insensitive `startsWith`/`endsWith`/`contains` Prisma string filters. */
export const buildStringFilter = (
  starts?: string,
  ends?: string,
  contains?: string,
): StringFilterCondition | undefined => {
  if (!starts && !ends && !contains) return undefined;

  return {
    ...(starts ? { startsWith: starts } : {}),
    ...(ends ? { endsWith: ends } : {}),
    ...(contains ? { contains } : {}),
    mode: 'insensitive',
  };
};

/** Builds numeric `{ gte, lte }` range filters. */
export const buildNumberRangeFilter = (
  min?: number,
  max?: number,
): { gte?: number; lte?: number } | undefined => {
  if (min === undefined && max === undefined) return undefined;

  return {
    ...(min !== undefined ? { gte: min } : {}),
    ...(max !== undefined ? { lte: max } : {}),
  };
};

/** Builds UTC day-range or `[from, to]` Prisma date filters. */
export const buildDateFilter = (
  exact?: string,
  from?: string,
  to?: string,
): { gte?: Date; lte?: Date } | undefined => {
  if (exact) {
    const datePart = exact.slice(0, 10);
    return {
      gte: new Date(`${datePart}T00:00:00.000Z`),
      lte: new Date(`${datePart}T23:59:59.999Z`),
    };
  }

  if (!from && !to) return undefined;

  return {
    ...(from ? { gte: new Date(from) } : {}),
    ...(to ? { lte: new Date(to) } : {}),
  };
};

/** Builds an `OR` list of case-insensitive `contains` clauses across searchable fields. */
export const buildSearchFilter = (
  search: string | undefined,
  fields: readonly string[],
): Record<string, { contains: string; mode: 'insensitive' }>[] | undefined => {
  const term = search?.trim();
  if (!term || fields.length === 0) return undefined;

  return fields.map((field) => ({
    [field]: { contains: term, mode: 'insensitive' as const },
  }));
};

/** Composes the Prisma `where` object from a `BaseFilter` DTO and field config. */
export const buildDynamicWhere = (
  dto: Record<string, unknown>,
  config: FilterConfig,
): Record<string, unknown> => {
  const where: Record<string, unknown> = {};

  for (const field of config.idFields ?? []) {
    const cond = buildIdFilter(dto[field] as string | string[] | undefined);
    if (cond !== undefined) where[field] = cond;
  }

  for (const field of config.stringFields ?? []) {
    const cond = buildStringFilter(
      dto[`${field}_starts`] as string | undefined,
      dto[`${field}_ends`] as string | undefined,
      dto[`${field}_contains`] as string | undefined,
    );
    if (cond) where[field] = cond;
  }

  for (const field of config.exactFields ?? []) {
    if (dto[field] !== undefined) where[field] = dto[field];
  }

  for (const field of config.numberFields ?? []) {
    const cond = buildNumberRangeFilter(
      dto[`${field}_min`] as number | undefined,
      dto[`${field}_max`] as number | undefined,
    );
    if (cond) where[field] = cond;
  }

  for (const field of config.dateFields ?? []) {
    const cond = buildDateFilter(
      dto[field] as string | undefined,
      dto[`${field}_from`] as string | undefined,
      dto[`${field}_to`] as string | undefined,
    );
    if (cond) where[field] = cond;
  }

  return where;
};
