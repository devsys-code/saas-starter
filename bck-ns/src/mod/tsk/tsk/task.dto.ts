import { TaskStatus } from '../../../../generated/prisma/enums.js';
import { DtoField } from '../../../utl/base.dto.js';

export class CreateTaskDto {
  @DtoField({ type: 'uuid', optional: true, example: '01950000-0000-7000-8000-000000000000' })
  tenant_id?: string;

  @DtoField({ type: 'uuid', optional: true, nullable: true, example: '01950000-0000-7000-8000-000000000001' })
  user_id?: string | null;

  @DtoField({ type: 'string', min: 1, max: 150, example: 'Revisar arquitectura' })
  title!: string;

  @DtoField({ type: 'string', max: 2000, optional: true, nullable: true, example: 'Detalle opcional' })
  description?: string | null;

  @DtoField({ type: 'number', min: 0, optional: true, default: 0, example: 25.5 })
  price?: number;

  @DtoField({ type: 'enum', enum: TaskStatus, optional: true, default: TaskStatus.yellow })
  status?: TaskStatus;

  @DtoField({ type: 'datetime', optional: true, nullable: true, example: '2026-12-31T23:59:59Z' })
  due_date?: string | null;
}

export class UpdateTaskDto {
  @DtoField({ type: 'uuid', optional: true, nullable: true, example: '01950000-0000-7000-8000-000000000001' })
  user_id?: string | null;

  @DtoField({ type: 'string', min: 1, max: 150, optional: true, nullable: false, example: 'Revisar arquitectura' })
  title?: string;

  @DtoField({ type: 'string', max: 2000, optional: true, nullable: true, example: 'Detalle opcional' })
  description?: string | null;

  @DtoField({ type: 'number', min: 0, optional: true, nullable: false, example: 25.5 })
  price?: number;

  @DtoField({ type: 'enum', enum: TaskStatus, optional: true, nullable: false, default: TaskStatus.yellow })
  status?: TaskStatus;

  @DtoField({ type: 'datetime', optional: true, nullable: true, example: '2026-12-31T23:59:59Z' })
  due_date?: string | null;
}
