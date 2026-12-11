import { Module } from '@nestjs/common';
import { TaskController } from './tsk.controller.js';
import { TaskService } from './tsk.service.js';

@Module({
  controllers: [TaskController],
  providers: [TaskService],
  exports: [TaskService],
})
export class TaskModule {}
