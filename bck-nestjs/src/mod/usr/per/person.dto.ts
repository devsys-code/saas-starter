import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, ValidateIf } from 'class-validator';
import { UserRole } from '../../../../generated/prisma/enums.js';
import { BaseDto, DtoField } from '../../../utl/base.dto.js';
import { BaseFilter } from '../../../utl/base.filter.js';
import { UuidListFilter } from '../../../utl/decorator.util.js';

export class CreatePersonDto extends BaseDto {
  @DtoField({ type: 'string', max: 80, example: 'Ana' })
  first_name: string;

  @DtoField({ type: 'string', max: 80, example: 'García' })
  last_name: string;

  @DtoField({
    type: 'string',
    max: 30,
    optional: true,
    nullable: true,
    example: '+591 70000000',
  })
  phone?: string | null;

  @DtoField({ type: 'email', max: 150, example: 'ana@empresa.com' })
  email: string;

  @DtoField({ type: 'string', min: 6, max: 128, example: 'Secret123*' })
  password: string;

  @DtoField({
    type: 'enum',
    enum: UserRole,
    optional: true,
    default: UserRole.member,
  })
  role?: UserRole;

  @DtoField({
    type: 'uuid',
    optional: true,
    description: 'Requerido para rol tenant; ignorado para otros roles',
  })
  tenant_id?: string;
}

export class UpdatePersonDto extends PartialType(CreatePersonDto) {}

export class FilterPersonDto extends BaseFilter {
  @UuidListFilter()
  user_id?: string[];

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  first_name_starts?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  first_name_ends?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  first_name_contains?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  last_name_starts?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  last_name_ends?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  last_name_contains?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  phone_starts?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  phone_ends?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  phone_contains?: string;
}
