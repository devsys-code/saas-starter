import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min, ValidateIf } from 'class-validator';

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 1000;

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
    maximum: MAX_PAGE_SIZE,
    description: '1-1000; 0 = todos los registros',
  })
  @ValidateIf((_, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(MAX_PAGE_SIZE)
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

export const getPaginationParams = (query: PaginationQueryDto) => {
  const rawSize = query.size !== undefined ? Number(query.size) : DEFAULT_PAGE_SIZE;

  if (rawSize === 0) {
    return { page: 1, size: 0, skip: undefined, take: undefined };
  }

  const page = query.page !== undefined ? Number(query.page) : 1;
  const size = Math.min(rawSize, MAX_PAGE_SIZE);
  return { page, size, skip: (page - 1) * size, take: size };
};
