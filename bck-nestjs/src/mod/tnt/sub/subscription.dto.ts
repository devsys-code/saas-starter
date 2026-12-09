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

export class CreateSubscriptionDto extends BaseDto {
  @DtoField({ type: 'uuid' })
  tenant_id: string;

  @DtoField({ type: 'uuid', optional: true })
  currency_id?: string;

  @DtoField({ type: 'string', max: 50, example: 'pro' })
  plan_name: string;

  @DtoField({ type: 'number', min: 0, decimals: 2, optional: true, default: 0, example: 29.99 })
  amount?: number;

  @DtoField({
    type: 'enum',
    enum: TrafficStatus,
    optional: true,
    default: TrafficStatus.green,
  })
  status?: TrafficStatus;

  @DtoField({ type: 'date', optional: true, example: '2026-12-03' })
  start_date?: string;

  @DtoField({
    type: 'date',
    optional: true,
    nullable: true,
    example: '2027-01-03',
  })
  end_date?: string | null;
}

export class UpdateSubscriptionDto extends PartialType(CreateSubscriptionDto) {}

export class FilterSubscriptionDto extends BaseFilter {
  @UuidListFilter()
  tenant_id?: string[];

  @UuidListFilter()
  currency_id?: string[];

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  plan_name_starts?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  plan_name_ends?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  plan_name_contains?: string;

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

  @ApiPropertyOptional({ enum: TrafficStatus })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(TrafficStatus)
  status?: TrafficStatus;

  @ApiPropertyOptional({ example: '2026-12-03' })
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  start_date?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  start_date_from?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  start_date_to?: string;

  @ApiPropertyOptional({ example: '2027-01-03' })
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  end_date?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  end_date_from?: string;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  end_date_to?: string;
}
