import { Module } from '@nestjs/common';
import { PaymentController } from './pay.controller.js';
import { PaymentService } from './pay.service.js';

@Module({
  controllers: [PaymentController],
  providers: [PaymentService],
  exports: [PaymentService],
})
export class PaymentModule {}
