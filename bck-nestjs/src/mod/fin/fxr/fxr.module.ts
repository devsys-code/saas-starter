import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../prisma/prisma.module.js';
import { FxrController } from './fxr.controller.js';
import { FxrService } from './fxr.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [FxrController],
  providers: [FxrService],
})
export class FxrModule {}
