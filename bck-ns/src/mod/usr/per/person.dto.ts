import { DtoField } from '../../../utl/base.dto.js';

export class CreatePersonDto {
  @DtoField({ type: 'uuid', example: '01950000-0000-7000-8000-000000000001' })
  user_id!: string;

  @DtoField({ type: 'string', min: 1, max: 80, example: 'Ada' })
  first_name!: string;

  @DtoField({ type: 'string', min: 1, max: 80, example: 'Lovelace' })
  last_name!: string;

  @DtoField({ type: 'string', max: 30, optional: true, nullable: true, example: '+1 555 0100' })
  phone?: string | null;
}

export class UpdatePersonDto {
  @DtoField({ type: 'string', min: 1, max: 80, optional: true, nullable: false, example: 'Ada' })
  first_name?: string;

  @DtoField({ type: 'string', min: 1, max: 80, optional: true, nullable: false, example: 'Lovelace' })
  last_name?: string;

  @DtoField({ type: 'string', max: 30, optional: true, nullable: true, example: '+1 555 0100' })
  phone?: string | null;
}
