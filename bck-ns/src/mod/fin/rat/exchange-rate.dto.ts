import { DtoField } from '../../../utl/base.dto.js';

export class CreateExchangeRateDto {
  @DtoField({ type: 'uuid', example: '01950000-0000-7000-8000-000000000010' })
  from_currency_id!: string;

  @DtoField({ type: 'uuid', example: '01950000-0000-7000-8000-000000000011' })
  to_currency_id!: string;

  @DtoField({ type: 'number', min: 0.000001, example: 36.5 })
  rate!: number;

  @DtoField({ type: 'datetime', example: '2026-12-13T00:00:00Z' })
  effective_at!: string;

  @DtoField({ type: 'string', max: 50, optional: true, nullable: true, example: 'BCV' })
  source?: string | null;
}

export class UpdateExchangeRateDto {
  @DtoField({ type: 'uuid', optional: true, nullable: false })
  from_currency_id?: string;

  @DtoField({ type: 'uuid', optional: true, nullable: false })
  to_currency_id?: string;

  @DtoField({ type: 'number', min: 0.000001, optional: true, nullable: false, example: 36.5 })
  rate?: number;

  @DtoField({ type: 'datetime', optional: true, nullable: false, example: '2026-12-13T00:00:00Z' })
  effective_at?: string;

  @DtoField({ type: 'string', max: 50, optional: true, nullable: true, example: 'BCV' })
  source?: string | null;
}
