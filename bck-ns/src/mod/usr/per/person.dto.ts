import { UserRole } from '../../../../generated/prisma/enums.js';
import { DtoField } from '../../../utl/base.dto.js';

export class CreatePersonDto {
  @DtoField({ type: 'uuid', optional: true, example: '01950000-0000-7000-8000-000000000000' })
  tenant_id?: string;

  @DtoField({ type: 'string', min: 3, max: 150, example: 'ada@acme.com' })
  email!: string;

  @DtoField({ type: 'string', min: 6, max: 255, example: 'Secret123!' })
  password!: string;

  @DtoField({ type: 'enum', enum: UserRole, optional: true, default: UserRole.member })
  role?: UserRole;

  @DtoField({ type: 'string', min: 1, max: 80, example: 'Ada' })
  first_name!: string;

  @DtoField({ type: 'string', min: 1, max: 80, example: 'Lovelace' })
  last_name!: string;

  @DtoField({ type: 'string', max: 30, optional: true, nullable: true, example: '+1 555 0100' })
  phone?: string | null;
}

export class UpdatePersonDto {
  @DtoField({ type: 'string', min: 3, max: 150, optional: true, nullable: false, example: 'ada@acme.com' })
  email?: string;

  @DtoField({ type: 'string', min: 6, max: 255, optional: true, nullable: false, example: 'NewSecret123!' })
  password?: string;

  @DtoField({ type: 'enum', enum: UserRole, optional: true, nullable: false })
  role?: UserRole;

  @DtoField({ type: 'string', min: 1, max: 80, optional: true, nullable: false, example: 'Ada' })
  first_name?: string;

  @DtoField({ type: 'string', min: 1, max: 80, optional: true, nullable: false, example: 'Lovelace' })
  last_name?: string;

  @DtoField({ type: 'string', max: 30, optional: true, nullable: true, example: '+1 555 0100' })
  phone?: string | null;
}
