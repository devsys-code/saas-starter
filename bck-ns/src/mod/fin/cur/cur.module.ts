import { Module } from '@nestjs/common';
import { CurrencyController } from './cur.controller.js';
import { CurrencyService } from './cur.service.js';

@Module({
  controllers: [CurrencyController],
  providers: [CurrencyService],
  exports: [CurrencyService],
})
export class CurrencyModule {}
