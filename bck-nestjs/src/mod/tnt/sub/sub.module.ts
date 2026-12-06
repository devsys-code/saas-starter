import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../prisma/prisma.module.js';
import { SubController } from './sub.controller.js';
import { SubService } from './sub.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [SubController],
  providers: [SubService],
})
export class SubModule {}
