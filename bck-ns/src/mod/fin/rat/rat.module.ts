import { Module } from '@nestjs/common';
import { ExchangeRateController } from './rat.controller.js';
import { ExchangeRateService } from './rat.service.js';

@Module({
  controllers: [ExchangeRateController],
  providers: [ExchangeRateService],
  exports: [ExchangeRateService],
})
export class ExchangeRateModule {}
