import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../prisma/prisma.module.js';
import { SedController } from './sed.controller.js';
import { SedService } from './sed.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [SedController],
  providers: [SedService],
})
export class SedModule {}
