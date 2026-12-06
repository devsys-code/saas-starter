import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../prisma/prisma.module.js';
import { PayController } from './pay.controller.js';
import { PayService } from './pay.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [PayController],
  providers: [PayService],
})
export class PayModule {}
