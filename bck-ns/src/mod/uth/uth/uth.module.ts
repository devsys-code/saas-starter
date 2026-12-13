import { Module } from '@nestjs/common';
import { UthController } from './uth.controller.js';
import { UthService } from './uth.service.js';

@Module({
  controllers: [UthController],
  providers: [UthService],
  exports: [UthService],
})
export class UthModule {}
