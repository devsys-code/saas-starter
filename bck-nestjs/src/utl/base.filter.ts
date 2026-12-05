import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsString,
  ValidateIf,
} from 'class-validator';
import { parseBool } from './base.dto.js';
import { UuidListFilter } from './decorator.util.js';
import type { OrderDir } from './ordering.util.js';
import { PaginationQueryDto } from './table.util.js';

export class BaseFilter extends PaginationQueryDto {
  @UuidListFilter()
  id?: string[];

  @ApiPropertyOptional({ default: true })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }) => parseBool(value))
  @IsBoolean()
  is_active?: boolean;

  @ApiPropertyOptional({ description: 'Search across text fields' })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  search?: string;

  @ApiPropertyOptional({ default: 'created_at' })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  order_by?: string;

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @ValidateIf((_, value) => value !== undefined)
  @IsIn(['asc', 'desc'])
  order_dir?: OrderDir;

  @ApiPropertyOptional({
    example: '2026-12-03',
    description: 'Exact date (ignores time)',
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  created_at?: string;

  @ApiPropertyOptional({ example: '2026-12-01T00:00:00.000Z' })
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  created_at_from?: string;

  @ApiPropertyOptional({ example: '2026-12-31T23:59:59.999Z' })
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  created_at_to?: string;
}
