import { DtoField } from '../../../utl/base.dto.js';

export class LoginDto {
  @DtoField({ type: 'string', min: 3, max: 150, example: 'admin@acme.com' })
  email!: string;

  @DtoField({ type: 'string', min: 1, max: 255, example: 'Secret123!' })
  password!: string;

  @DtoField({ type: 'string', min: 1, max: 80, optional: true, example: 'acme-corp' })
  tenant_slug?: string;
}
