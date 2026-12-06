import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  ParseBoolPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ApiActiveQuery, UuidParam } from '../../../utl/decorator.util.js';
import { AppPolicy } from '../../uth/uth/uth.policy.js';
import {
  CreateTaskDto,
  FilterTaskDto,
  UpdateTaskDto,
} from './task.dto.js';
import { TskService } from './tsk.service.js';

@ApiTags('task')
@ApiBearerAuth()
@Controller('task')
export class TskController {
  constructor(private readonly tskService: TskService) {}

  @Get()
  @Can(AppPolicy, 'read')
  listTask(@Query() query: FilterTaskDto) {
    return this.tskService.listTask(query, query);
  }

  @Get('detail/:id')
  @ApiActiveQuery()
  @Can(AppPolicy, 'read')
  detailTask(
    @UuidParam() id: string,
    @Query('is_active', new DefaultValuePipe(true), ParseBoolPipe)
    isActive: boolean,
  ) {
    return this.tskService.detailTask(id, isActive);
  }

  @Post('create')
  @Can(AppPolicy, 'write')
  createTask(@Body() dto: CreateTaskDto) {
    return this.tskService.createTask(dto);
  }

  @Patch('update/:id')
  @Can(AppPolicy, 'write')
  updateTask(@UuidParam() id: string, @Body() dto: UpdateTaskDto) {
    return this.tskService.updateTask(id, dto);
  }

  @Delete('delete/:id')
  @Can(AppPolicy, 'adminOnly')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteTask(@UuidParam() id: string) {
    return this.tskService.deleteTask(id);
  }

  @Patch('restore/:id')
  @Can(AppPolicy, 'adminOnly')
  restoreTask(@UuidParam() id: string) {
    return this.tskService.restoreTask(id);
  }
}
