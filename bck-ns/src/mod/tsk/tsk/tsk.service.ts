import { Injectable } from '@nestjs/common';
import type { Task } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseService, type PrismaDelegate } from '../../../utl/crud.service.js';
import type { FilterConfig } from '../../../utl/filter.js';
import type { CreateTaskDto, UpdateTaskDto } from './task.dto.js';
import { TASK_FILTER_CONFIG } from './task.filter.js';
import { prepareTaskCreate, prepareTaskUpdate } from './tsk.util.js';

@Injectable()
export class TaskService extends BaseService<Task, CreateTaskDto, UpdateTaskDto> {
  constructor(private readonly prisma: PrismaService) {
    super(prisma.task as unknown as PrismaDelegate<Task>, TASK_FILTER_CONFIG, 'Task', {
      tenantPath: ['tenant_id'],
      memberField: 'user_id',
      injectTenant: true,
      injectMemberOnCreate: true,
    });
  }

  listTask = (query: Record<string, unknown>, filter?: FilterConfig) => this.list(query, filter);

  detailTask = (id: string, isActive = true) => this.detail(id, isActive);

  createTask = (dto: CreateTaskDto) => this.create(dto, prepareTaskCreate(this.prisma));

  updateTask = (id: string, dto: UpdateTaskDto) => this.update(id, dto, prepareTaskUpdate(this.prisma));

  deleteTask = (id: string) => this.delete(id);

  restoreTask = (id: string) => this.restore(id);
}
