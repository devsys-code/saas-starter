import { DtoField } from '../../../utl/base.dto.js';

export class CreateCurrencyDto {
  @DtoField({ type: 'string', min: 1, max: 10, example: 'USD' })
  code!: string;

  @DtoField({ type: 'string', min: 1, max: 80, example: 'Dólar estadounidense' })
  name!: string;

  @DtoField({ type: 'string', min: 1, max: 10, example: '$' })
  symbol!: string;

  @DtoField({ type: 'int', min: 0, max: 6, optional: true, default: 2, example: 2 })
  decimals?: number;

  @DtoField({ type: 'boolean', optional: true, default: false, example: false })
  is_base?: boolean;

  @DtoField({ type: 'boolean', optional: true, default: true, example: true })
  allows_subscription?: boolean;
}

export class UpdateCurrencyDto {
  @DtoField({ type: 'string', min: 1, max: 10, optional: true, nullable: false, example: 'USD' })
  code?: string;

  @DtoField({ type: 'string', min: 1, max: 80, optional: true, nullable: false, example: 'Dólar estadounidense' })
  name?: string;

  @DtoField({ type: 'string', min: 1, max: 10, optional: true, nullable: false, example: '$' })
  symbol?: string;

  @DtoField({ type: 'int', min: 0, max: 6, optional: true, nullable: false, example: 2 })
  decimals?: number;

  @DtoField({ type: 'boolean', optional: true, nullable: false })
  is_base?: boolean;

  @DtoField({ type: 'boolean', optional: true, nullable: false })
  allows_subscription?: boolean;
}
