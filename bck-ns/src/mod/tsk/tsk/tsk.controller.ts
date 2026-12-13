import { Body, Controller, Query, ValidationPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { Task } from '../../../../generated/prisma/client.js';
import type { PaginatedResult } from '../../../utl/crud.service.js';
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
import { type DetailQuery, DetailQueryPipe } from '../../../utl/filter.js';
import { PaginationQueryDto } from '../../../utl/table.util.js';
import { Roles } from '../../../utl/tenant.util.js';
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
@ApiBearerAuth()
@Controller('api/task')
export class TaskController {
  constructor(private readonly service: TaskService) {}

  @CrudList('Task')
  @ApiQuery({ name: 'status', required: false, type: String })
  @Roles('tenant', 'admin', 'member', 'viewer')
  listTask(@Query(listQueryPipe) query: PaginationQueryDto & Record<string, unknown>): Promise<PaginatedResult<Task>> {
    return this.service.listTask(query);
  }

  @CrudCreate('Task')
  @Roles('tenant', 'admin', 'member')
  createTask(@Body() body: CreateTaskDto): Promise<Task> {
    return this.service.createTask(body);
  }

  @CrudDetail('Task')
  @ApiActiveQuery()
  @Roles('tenant', 'admin', 'member', 'viewer')
  detailTask(@UuidParam() id: string, @Query(detailQueryPipe) query: DetailQuery): Promise<Task> {
    return this.service.detailTask(id, query.isActive);
  }

  @CrudPatchUpdate('Task')
  @Roles('tenant', 'admin', 'member')
  updateTask(@UuidParam() id: string, @Body() body: UpdateTaskDto): Promise<Task> {
    return this.service.updateTask(id, body);
  }

  @CrudPatchDelete('Task')
  @Roles('tenant', 'admin')
  deleteTask(@UuidParam() id: string): Promise<Task> {
    return this.service.deleteTask(id);
  }

  @CrudRestore('Task')
  @Roles('tenant', 'admin')
  restoreTask(@UuidParam() id: string): Promise<Task> {
    return this.service.restoreTask(id);
  }
}
