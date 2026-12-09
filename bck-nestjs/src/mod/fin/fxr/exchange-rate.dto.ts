import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateIf,
} from 'class-validator';
import { BaseDto, DtoField } from '../../../utl/base.dto.js';
import { BaseFilter } from '../../../utl/base.filter.js';
import { UuidListFilter } from '../../../utl/decorator.util.js';

export class CreateExchangeRateDto extends BaseDto {
  @DtoField({ type: 'uuid' })
  from_currency_id: string;

  @DtoField({ type: 'uuid' })
  to_currency_id: string;

  @DtoField({
    type: 'number',
    decimals: 6,
    min: 0.000001,
    example: 50.0,
  })
  rate: number;

  @DtoField({
    type: 'datetime',
    example: '2026-12-05T00:00:00.000Z',
  })
  effective_at: string;

  @DtoField({
    type: 'string',
    max: 50,
    optional: true,
    nullable: true,
    example: 'BCV',
  })
  source?: string | null;
}

export class UpdateExchangeRateDto extends PartialType(CreateExchangeRateDto) {}

export class FilterExchangeRateDto extends BaseFilter {
  @UuidListFilter()
  from_currency_id?: string[];

  @UuidListFilter()
  to_currency_id?: string[];

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  rate_min?: number;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  rate_max?: number;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  source_starts?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  source_ends?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  source_contains?: string;

  @ApiPropertyOptional({ example: '2026-12-05' })
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  effective_at?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  effective_at_from?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  effective_at_to?: string;
}

export class LatestExchangeRateQueryDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  from: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  to: string;

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsDateString()
  at?: string;
}
