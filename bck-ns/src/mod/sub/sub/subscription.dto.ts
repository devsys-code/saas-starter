import { SubscriptionStatus } from '../../../../generated/prisma/enums.js';
import { DtoField } from '../../../utl/base.dto.js';

export class CreateSubscriptionDto {
  @DtoField({ type: 'uuid', optional: true, example: '01950000-0000-7000-8000-000000000000' })
  tenant_id?: string;

  @DtoField({ type: 'uuid', example: '01950000-0000-7000-8000-000000000010' })
  currency_id!: string;

  @DtoField({ type: 'string', min: 1, max: 50, example: 'pro' })
  plan_name!: string;

  @DtoField({ type: 'number', min: 0, optional: true, default: 0, example: 49.99 })
  amount?: number;

  @DtoField({ type: 'enum', enum: SubscriptionStatus, optional: true, default: SubscriptionStatus.green })
  status?: SubscriptionStatus;

  @DtoField({ type: 'datetime', example: '2026-12-01T00:00:00Z' })
  start_date!: string;

  @DtoField({ type: 'datetime', optional: true, nullable: true, example: '2027-01-01T00:00:00Z' })
  end_date?: string | null;
}

export class UpdateSubscriptionDto {
  @DtoField({ type: 'uuid', optional: true, nullable: false })
  currency_id?: string;

  @DtoField({ type: 'string', min: 1, max: 50, optional: true, nullable: false, example: 'pro' })
  plan_name?: string;

  @DtoField({ type: 'number', min: 0, optional: true, nullable: false, example: 49.99 })
  amount?: number;

  @DtoField({ type: 'enum', enum: SubscriptionStatus, optional: true, nullable: false })
  status?: SubscriptionStatus;

  @DtoField({ type: 'datetime', optional: true, nullable: false, example: '2026-12-01T00:00:00Z' })
  start_date?: string;

  @DtoField({ type: 'datetime', optional: true, nullable: true, example: '2027-01-01T00:00:00Z' })
  end_date?: string | null;
}
