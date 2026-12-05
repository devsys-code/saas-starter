import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, IsString, ValidateIf } from 'class-validator';
import { UserRole } from '../../../../generated/prisma/enums.js';
import { BaseDto, DtoField } from '../../../utl/base.dto.js';
import { BaseFilter } from '../../../utl/base.filter.js';
import { UuidListFilter } from '../../../utl/decorator.util.js';

export class CreateUserDto extends BaseDto {
  @DtoField({
    type: 'uuid',
    optional: true,
    description: 'Opcional para admin (se toma del usuario conectado)',
  })
  tenant_id?: string;

  @DtoField({ type: 'email', max: 150, example: 'ana@acme.com' })
  email: string;

  @DtoField({ type: 'string', min: 8, max: 128, example: 'StrongPass123!' })
  password: string;

  @DtoField({
    type: 'enum',
    enum: UserRole,
    optional: true,
    default: UserRole.member,
  })
  role?: UserRole;
}

export class UpdateUserDto extends PartialType(CreateUserDto) {}

export class FilterUserDto extends BaseFilter {
  @UuidListFilter()
  tenant_id?: string[];

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  email_starts?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  email_ends?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  email_contains?: string;

  @ApiPropertyOptional({ enum: UserRole })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(UserRole)
  role?: UserRole;
}
