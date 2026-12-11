import { Injectable } from '@nestjs/common';
import type { Task } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseCrudService, type PrismaDelegate } from '../../../utl/crud.service.js';
import type { GenericFilterConfig } from '../../../utl/filter.js';
import type { CreateTaskDto, UpdateTaskDto } from './task.dto.js';
import { TASK_FILTER_CONFIG } from './task.filter.js';

@Injectable()
export class TaskService extends BaseCrudService<Task, CreateTaskDto, UpdateTaskDto> {
  constructor(prisma: PrismaService) {
    super(prisma.task as unknown as PrismaDelegate<Task>, TASK_FILTER_CONFIG, 'Task');
  }

  listTask = (query: Record<string, unknown>, filter?: GenericFilterConfig) => this.list(query, filter);

  detailTask = (id: string, isActive = true) => this.detail(id, isActive);

  createTask = (dto: CreateTaskDto) => this.create(dto);

  updateTask = (id: string, dto: UpdateTaskDto) => this.update(id, dto);

  deleteTask = (id: string) => this.delete(id);

  restoreTask = (id: string) => this.restore(id);
}
