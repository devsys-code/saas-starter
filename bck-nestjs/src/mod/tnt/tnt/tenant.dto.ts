import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, ValidateIf } from 'class-validator';
import { BaseDto, DtoField } from '../../../utl/base.dto.js';
import { BaseFilter } from '../../../utl/base.filter.js';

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
}
