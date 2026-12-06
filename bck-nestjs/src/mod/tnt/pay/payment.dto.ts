import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';
import { TrafficStatus } from '../../../../generated/prisma/enums.js';
import { BaseDto, DtoField } from '../../../utl/base.dto.js';
import { BaseFilter } from '../../../utl/base.filter.js';
import { UuidListFilter } from '../../../utl/decorator.util.js';

export class CreatePaymentDto extends BaseDto {
  @DtoField({ type: 'uuid' })
  subscription_id: string;

  @DtoField({ type: 'number', min: 0, example: 29.99 })
  amount: number;

  @DtoField({ type: 'string', max: 10, optional: true, example: 'USD', default: 'USD' })
  currency?: string;

  @DtoField({
    type: 'enum',
    enum: TrafficStatus,
    optional: true,
    default: TrafficStatus.green,
  })
  status?: TrafficStatus;

  @DtoField({
    type: 'date',
    optional: true,
    nullable: true,
    example: '2026-12-03T12:00:00.000Z',
  })
  paid_at?: string | null;
}

export class UpdatePaymentDto extends PartialType(CreatePaymentDto) {}

export class FilterPaymentDto extends BaseFilter {
  @UuidListFilter()
  subscription_id?: string[];

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount_min?: number;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount_max?: number;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  currency_starts?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  currency_ends?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  currency_contains?: string;

  @ApiPropertyOptional({ enum: TrafficStatus })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(TrafficStatus)
  status?: TrafficStatus;

  @ApiPropertyOptional({ example: '2026-12-03' })
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  paid_at?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  paid_at_from?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  paid_at_to?: string;
}
