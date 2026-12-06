import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../prisma/prisma.module.js';
import { UsrController } from './usr.controller.js';
import { UsrService } from './usr.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [UsrController],
  providers: [UsrService],
})
export class UsrModule {}
