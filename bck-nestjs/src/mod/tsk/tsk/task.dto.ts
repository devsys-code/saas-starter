import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsString, ValidateIf } from 'class-validator';
import { TrafficStatus } from '../../../../generated/prisma/enums.js';
import { BaseDto, DtoField } from '../../../utl/base.dto.js';
import { BaseFilter } from '../../../utl/base.filter.js';
import { UuidListFilter } from '../../../utl/decorator.util.js';

export class CreateTaskDto extends BaseDto {
  @DtoField({
    type: 'uuid',
    optional: true,
    description: 'Opcional para admin/member (se toma del usuario conectado)',
  })
  tenant_id?: string;

  @DtoField({ type: 'uuid', optional: true, nullable: true })
  user_id?: string | null;

  @DtoField({
    type: 'string',
    max: 150,
    example: 'Configurar base de datos PostgreSQL',
  })
  title: string;

  @DtoField({
    type: 'string',
    max: 2000,
    optional: true,
    nullable: true,
    example: 'Ejecutar migración inicial con Prisma',
  })
  description?: string | null;

  @DtoField({
    type: 'enum',
    enum: TrafficStatus,
    optional: true,
    default: TrafficStatus.yellow,
  })
  status?: TrafficStatus;

  @DtoField({
    type: 'date',
    optional: true,
    nullable: true,
    example: '2026-12-10',
  })
  due_date?: string | null;
}

export class UpdateTaskDto extends PartialType(CreateTaskDto) {}

export class FilterTaskDto extends BaseFilter {
  @UuidListFilter()
  tenant_id?: string[];

  @UuidListFilter()
  user_id?: string[];

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  title_starts?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  title_ends?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  title_contains?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  description_starts?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  description_ends?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  description_contains?: string;

  @ApiPropertyOptional({ enum: TrafficStatus })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(TrafficStatus)
  status?: TrafficStatus;

  @ApiPropertyOptional({ example: '2026-12-10' })
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  due_date?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  due_date_from?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  due_date_to?: string;
}
