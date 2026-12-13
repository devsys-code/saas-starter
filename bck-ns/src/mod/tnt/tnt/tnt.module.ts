import { Module } from '@nestjs/common';
import { TenantController } from './tnt.controller.js';
import { TenantService } from './tnt.service.js';

@Module({
  controllers: [TenantController],
  providers: [TenantService],
  exports: [TenantService],
})
export class TenantModule {}
