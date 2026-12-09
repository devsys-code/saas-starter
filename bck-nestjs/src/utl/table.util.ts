import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min, ValidateIf } from 'class-validator';

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 1000;
/** Tope de filas cuando size=0 (exportaciones), para no cargar tablas completas en memoria. */
export const MAX_EXPORT_SIZE = 10000;

export class PaginationQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @ValidateIf((_, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1_000_000)
  page?: number;

  @ApiPropertyOptional({
    default: DEFAULT_PAGE_SIZE,
    minimum: 0,
    description: `Use 0 to return all records (capped at ${MAX_EXPORT_SIZE}; max ${MAX_PAGE_SIZE} when paginated)`,
  })
  @ValidateIf((_, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  size?: number;
}

export interface PaginatedResult<T> {
  count: number;
  page: number;
  size: number;
  next: number | null;
  previous: number | null;
  first: number | null;
  last: number | null;
  results: T[];
}

/** Computes `page`, `size`, `skip`, and `take` while honoring `size=0` export caps. */
export const getPaginationParams = (query: PaginationQueryDto) => {
  const page = query.page ?? 1;
  const rawSize = query.size ?? DEFAULT_PAGE_SIZE;

  if (rawSize === 0) {
    return { page: 1, size: 0, skip: undefined, take: MAX_EXPORT_SIZE };
  }

  const size = Math.min(rawSize, MAX_PAGE_SIZE);

  return {
    page,
    size,
    skip: (page - 1) * size,
    take: size,
  };
};

/** Wraps query rows and total count into the standard paginated envelope. */
export const buildPaginatedResult = <T>(
  results: T[],
  count: number,
  page: number,
  size: number,
): PaginatedResult<T> => {
  if (size === 0) {
    const hasItems = count > 0;
    return {
      count,
      page: 1,
      size: 0,
      next: null,
      previous: null,
      first: hasItems ? 1 : null,
      last: hasItems ? 1 : null,
      results,
    };
  }

  const totalPages = Math.ceil(count / size);

  return {
    count,
    page,
    size,
    next: page < totalPages ? page + 1 : null,
    previous: page > 1 ? page - 1 : null,
    first: totalPages > 0 ? 1 : null,
    last: totalPages > 0 ? totalPages : null,
    results,
  };
};
