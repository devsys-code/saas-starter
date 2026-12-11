import { TaskStatus } from '../../../../generated/prisma/enums.js';
import { DtoField } from '../../../utl/base.dto.js';

export class CreateTaskDto {
  @DtoField({ type: 'string', min: 1, max: 200, example: 'Revisar arquitectura' })
  title!: string;

  @DtoField({ type: 'string', max: 2000, optional: true, nullable: true, example: 'Detalle opcional' })
  description?: string | null;

  @DtoField({ type: 'enum', enum: TaskStatus, optional: true, default: TaskStatus.yellow })
  status?: TaskStatus;
}

export class UpdateTaskDto {
  @DtoField({ type: 'string', min: 1, max: 200, optional: true, nullable: false, example: 'Revisar arquitectura' })
  title?: string;

  @DtoField({ type: 'string', max: 2000, optional: true, nullable: true, example: 'Detalle opcional' })
  description?: string | null;

  @DtoField({ type: 'enum', enum: TaskStatus, optional: true, nullable: false, default: TaskStatus.yellow })
  status?: TaskStatus;
}
