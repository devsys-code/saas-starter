import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../prisma/prisma.module.js';
import { CurController } from './cur.controller.js';
import { CurService } from './cur.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [CurController],
  providers: [CurService],
})
export class CurModule {}
