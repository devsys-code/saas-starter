import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../prisma/prisma.module.js';
import { TskController } from './tsk.controller.js';
import { TskService } from './tsk.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [TskController],
  providers: [TskService],
})
export class TskModule {}
