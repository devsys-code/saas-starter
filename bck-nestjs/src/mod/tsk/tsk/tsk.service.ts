import { Injectable } from '@nestjs/common';
import { AuthenticationContext } from '@nestjs/authentication';
import type { Task } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseCrudService } from '../../../utl/crud.service.js';
import type { PaginationQueryDto } from '../../../utl/table.util.js';
import { CreateTaskDto, FilterTaskDto, UpdateTaskDto } from './task.dto.js';
import { mapTaskDates, validateTaskRefs } from './tsk.util.js';

@Injectable()
export class TskService extends BaseCrudService<Task, FilterTaskDto> {
  constructor(prisma: PrismaService, authContext: AuthenticationContext) {
    super({
      entityName: 'Task',
      delegate: prisma.task,
      authContext,
      tenantScope: true,
      stringFields: ['title', 'description'],
      idFields: ['tenant_id', 'user_id'],
      exactFields: ['status'],
      numberFields: ['price'],
      dateFields: ['due_date'],
      orderFields: ['id', 'tenant_id', 'user_id', 'title', 'price', 'status', 'due_date', 'is_active', 'created_at', 'updated_at', 'deleted_at'],
      transformCreate: mapTaskDates,
      transformUpdate: mapTaskDates,
      validateWrite: (data, ctx) => validateTaskRefs(prisma, data, ctx),
    });
  }

  listTask = (query: PaginationQueryDto, filter?: FilterTaskDto) =>
    this.list(query, filter);

  detailTask = (id: string, isActive = true) => this.detail(id, isActive);

  createTask = (dto: CreateTaskDto) => this.create(dto);

  updateTask = (id: string, dto: UpdateTaskDto) => this.update(id, dto);

  deleteTask = (id: string) => this.delete(id);

  restoreTask = (id: string) => this.restore(id);
}
