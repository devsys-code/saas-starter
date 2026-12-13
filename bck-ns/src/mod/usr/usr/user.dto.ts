import { UserRole } from '../../../../generated/prisma/enums.js';
import { DtoField } from '../../../utl/base.dto.js';

export class CreateUserDto {
  @DtoField({ type: 'uuid', optional: true, example: '01950000-0000-7000-8000-000000000000' })
  tenant_id?: string;

  @DtoField({ type: 'string', min: 3, max: 150, example: 'admin@acme.com' })
  email!: string;

  @DtoField({ type: 'string', min: 6, max: 255, example: 'Secret123!' })
  password!: string;

  @DtoField({ type: 'enum', enum: UserRole, optional: true, default: UserRole.member })
  role?: UserRole;
}

export class UpdateUserDto {
  @DtoField({ type: 'string', min: 3, max: 150, optional: true, nullable: false, example: 'admin@acme.com' })
  email?: string;

  @DtoField({ type: 'string', min: 6, max: 255, optional: true, nullable: false, example: 'NewSecret123!' })
  password?: string;

  @DtoField({ type: 'enum', enum: UserRole, optional: true, nullable: false })
  role?: UserRole;
}
