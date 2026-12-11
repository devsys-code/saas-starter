import { Body, Controller, Query, ValidationPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Task } from '../../../../generated/prisma/client.js';
import type { PaginatedResult } from '../../../utl/crud.service.js';
import { type DetailQuery, DetailQueryPipe } from '../../../utl/filter.js';
import {
  ApiActiveQuery,
  CrudCreate,
  CrudDetail,
  CrudList,
  CrudPatchDelete,
  CrudPatchUpdate,
  CrudRestore,
  UuidParam,
} from '../../../utl/decorator.util.js';
import { PaginationQueryDto } from '../../../utl/table.util.js';
import { CreateTaskDto, UpdateTaskDto } from './task.dto.js';
import { TaskService } from './tsk.service.js';

const listQueryPipe = new ValidationPipe({
  expectedType: PaginationQueryDto,
  transform: true,
  whitelist: false,
  forbidNonWhitelisted: false,
});

const detailQueryPipe = new DetailQueryPipe();

@ApiTags('Tasks')
@Controller('api/task')
export class TaskController {
  constructor(private readonly service: TaskService) {}

  @CrudList('Task')
  listTask(@Query(listQueryPipe) query: PaginationQueryDto & Record<string, unknown>): Promise<PaginatedResult<Task>> {
    return this.service.listTask(query);
  }

  @CrudCreate('Task')
  createTask(@Body() body: CreateTaskDto): Promise<Task> {
    return this.service.createTask(body);
  }

  @CrudDetail('Task')
  @ApiActiveQuery()
  detailTask(@UuidParam() id: string, @Query(detailQueryPipe) query: DetailQuery): Promise<Task> {
    return this.service.detailTask(id, query.isActive);
  }

  @CrudPatchUpdate('Task')
  updateTask(@UuidParam() id: string, @Body() body: UpdateTaskDto): Promise<Task> {
    return this.service.updateTask(id, body);
  }

  @CrudPatchDelete('Task')
  deleteTask(@UuidParam() id: string): Promise<Task> {
    return this.service.deleteTask(id);
  }

  @CrudRestore('Task')
  restoreTask(@UuidParam() id: string): Promise<Task> {
    return this.service.restoreTask(id);
  }
}
