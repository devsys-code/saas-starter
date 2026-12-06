import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../prisma/prisma.module.js';
import { PerController } from './per.controller.js';
import { PerService } from './per.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [PerController],
  providers: [PerService],
})
export class PerModule {}
