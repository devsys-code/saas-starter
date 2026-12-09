import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsString, ValidateIf } from 'class-validator';
import { BaseDto, DtoField, parseBool } from '../../../utl/base.dto.js';
import { BaseFilter } from '../../../utl/base.filter.js';

export class CreateCurrencyDto extends BaseDto {
  @DtoField({ type: 'string', max: 10, example: 'USD' })
  code: string;

  @DtoField({ type: 'string', max: 80, example: 'US Dollar' })
  name: string;

  @DtoField({ type: 'string', max: 10, example: '$' })
  symbol: string;

  @DtoField({ type: 'int', min: 0, max: 6, optional: true, default: 2, example: 2 })
  decimals?: number;

  @DtoField({ type: 'boolean', optional: true, default: false, example: false })
  is_base?: boolean;

  @DtoField({ type: 'boolean', optional: true, default: true, example: true })
  allows_subscription?: boolean;
}

export class UpdateCurrencyDto extends PartialType(CreateCurrencyDto) {}

export class FilterCurrencyDto extends BaseFilter {
  @ApiPropertyOptional({ description: 'Exact match (unique)' })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  code?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  name_starts?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  name_ends?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  name_contains?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }) => parseBool(value))
  @IsBoolean()
  is_base?: boolean;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }) => parseBool(value))
  @IsBoolean()
  allows_subscription?: boolean;
}
