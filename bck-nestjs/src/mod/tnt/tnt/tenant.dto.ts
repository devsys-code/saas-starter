import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, ValidateIf } from 'class-validator';
import { BaseDto, DtoField } from '../../../utl/base.dto.js';
import { BaseFilter } from '../../../utl/base.filter.js';
import { UuidListFilter } from '../../../utl/decorator.util.js';

export class CreateTenantDto extends BaseDto {
  @DtoField({ type: 'string', max: 120, example: 'Acme Corp' })
  name: string;

  @DtoField({
    type: 'string',
    max: 80,
    example: 'acme-corp',
    pattern: /^[a-z0-9-]+$/,
    patternMessage: 'slug must contain only lowercase letters, numbers, and hyphens',
  })
  slug: string;

  @DtoField({
    type: 'string',
    min: 2,
    max: 2,
    optional: true,
    default: 'US',
    example: 'VE',
    pattern: /^[A-Za-z]{2}$/,
    patternMessage: 'country_code must be a 2-letter ISO code',
  })
  country_code?: string;

  @DtoField({ type: 'uuid', optional: true })
  reference_currency_id?: string;

  @DtoField({ type: 'uuid', optional: true })
  currency_id?: string;
}

export class UpdateTenantDto extends PartialType(CreateTenantDto) {}

export class FilterTenantDto extends BaseFilter {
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

  @ApiPropertyOptional({ description: 'Exact match (unique)' })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  slug?: string;

  @ApiPropertyOptional({ example: 'VE' })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  country_code?: string;

  @UuidListFilter()
  reference_currency_id?: string[];

  @UuidListFilter()
  currency_id?: string[];
}
