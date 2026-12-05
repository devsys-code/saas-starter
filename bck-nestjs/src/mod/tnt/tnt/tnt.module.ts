import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../prisma/prisma.module.js';
import { TntController } from './tnt.controller.js';
import { TntService } from './tnt.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [TntController],
  providers: [TntService],
})
export class TntModule {}
