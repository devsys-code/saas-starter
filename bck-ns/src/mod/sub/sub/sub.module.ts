import { Module } from '@nestjs/common';
import { SubscriptionController } from './sub.controller.js';
import { SubscriptionService } from './sub.service.js';

@Module({
  controllers: [SubscriptionController],
  providers: [SubscriptionService],
  exports: [SubscriptionService],
})
export class SubscriptionModule {}
