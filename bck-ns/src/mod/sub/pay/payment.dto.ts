import { PaymentStatus } from '../../../../generated/prisma/enums.js';
import { DtoField } from '../../../utl/base.dto.js';

export class CreatePaymentDto {
  @DtoField({ type: 'uuid', example: '01950000-0000-7000-8000-000000000020' })
  subscription_id!: string;

  @DtoField({ type: 'uuid', example: '01950000-0000-7000-8000-000000000010' })
  currency_id!: string;

  @DtoField({ type: 'number', min: 0.01, example: 49.99 })
  amount!: number;

  @DtoField({ type: 'number', min: 0.000001, optional: true, default: 1, example: 1 })
  exchange_rate?: number;

  @DtoField({ type: 'number', min: 0, optional: true, example: 49.99 })
  base_amount?: number;

  @DtoField({ type: 'enum', enum: PaymentStatus, optional: true, default: PaymentStatus.green })
  status?: PaymentStatus;

  @DtoField({ type: 'datetime', optional: true, nullable: true, example: '2026-12-13T12:00:00Z' })
  paid_at?: string | null;
}

export class UpdatePaymentDto {
  @DtoField({ type: 'uuid', optional: true, nullable: false })
  currency_id?: string;

  @DtoField({ type: 'number', min: 0.01, optional: true, nullable: false, example: 49.99 })
  amount?: number;

  @DtoField({ type: 'number', min: 0.000001, optional: true, nullable: false, example: 1 })
  exchange_rate?: number;

  @DtoField({ type: 'number', min: 0, optional: true, nullable: false, example: 49.99 })
  base_amount?: number;

  @DtoField({ type: 'enum', enum: PaymentStatus, optional: true, nullable: false })
  status?: PaymentStatus;

  @DtoField({ type: 'datetime', optional: true, nullable: true, example: '2026-12-13T12:00:00Z' })
  paid_at?: string | null;
}
