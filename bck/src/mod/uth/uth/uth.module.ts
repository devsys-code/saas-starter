import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../prisma/prisma.module.js';
import { UthController } from './uth.controller.js';
import { AppPolicy } from './uth.policy.js';
import { JwtAuthProvider } from './uth.provider.js';
import { UthService } from './uth.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [UthController],
  providers: [UthService, JwtAuthProvider, AppPolicy],
  exports: [AppPolicy],
})
export class UthModule {}
