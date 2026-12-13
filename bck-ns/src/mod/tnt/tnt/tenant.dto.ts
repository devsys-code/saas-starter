import { DtoField } from '../../../utl/base.dto.js';

export class CreateTenantDto {
  @DtoField({ type: 'string', min: 1, max: 120, example: 'Acme Corp' })
  name!: string;

  @DtoField({ type: 'string', min: 1, max: 80, example: 'acme-corp' })
  slug!: string;

  @DtoField({ type: 'string', min: 3, max: 150, example: 'admin@acme.com' })
  email!: string;

  @DtoField({ type: 'string', min: 6, max: 255, example: 'Secret123!' })
  password!: string;

  @DtoField({ type: 'string', min: 1, max: 80, example: 'Ada' })
  first_name!: string;

  @DtoField({ type: 'string', min: 1, max: 80, example: 'Lovelace' })
  last_name!: string;

  @DtoField({ type: 'string', max: 30, optional: true, nullable: true, example: '+1 555 0100' })
  phone?: string | null;
}

export class UpdateTenantDto {
  @DtoField({ type: 'string', min: 1, max: 120, optional: true, nullable: false, example: 'Acme Corp' })
  name?: string;

  @DtoField({ type: 'string', min: 1, max: 80, optional: true, nullable: false, example: 'acme-corp' })
  slug?: string;
}
