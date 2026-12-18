import { Body, Controller, Query, ValidationPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Payment } from '../../../../generated/prisma/client.js';
import type { PaginatedResult } from '../../../utl/crud.service.js';
import {
  ApiActiveQuery,
  CrudCreate,
  CrudDetail,
  CrudList,
  CrudPatchDelete,
  CrudPatchUpdate,
  CrudRestore,
  UuidParam,
} from '../../../utl/decorator.util.js';
import { type DetailQuery, DetailQueryPipe } from '../../../utl/filter.js';
import { PaginationQueryDto } from '../../../utl/table.util.js';
import { Roles } from '../../../utl/tenant.util.js';
import { CreatePaymentDto, UpdatePaymentDto } from './payment.dto.js';
import { PaymentService } from './pay.service.js';

const listQueryPipe = new ValidationPipe({
  expectedType: PaginationQueryDto,
  transform: true,
  whitelist: false,
  forbidNonWhitelisted: false,
});

const detailQueryPipe = new DetailQueryPipe();

@ApiTags('Payments')
@ApiBearerAuth()
@Controller('api/payment')
export class PaymentController {
  constructor(private readonly service: PaymentService) {}

  @CrudList('Payment')
  @Roles('tenant', 'admin', 'member', 'viewer')
  listPayment(@Query(listQueryPipe) query: PaginationQueryDto & Record<string, unknown>): Promise<PaginatedResult<Payment>> {
    return this.service.listPayment(query);
  }

  @CrudCreate('Payment')
  @Roles('tenant', 'admin')
  createPayment(@Body() body: CreatePaymentDto): Promise<Payment> {
    return this.service.createPayment(body);
  }

  @CrudDetail('Payment')
  @ApiActiveQuery()
  @Roles('tenant', 'admin', 'member', 'viewer')
  detailPayment(@UuidParam() id: string, @Query(detailQueryPipe) query: DetailQuery): Promise<Payment> {
    return this.service.detailPayment(id, query.isActive);
  }

  @CrudPatchUpdate('Payment')
  @Roles('tenant', 'admin')
  updatePayment(@UuidParam() id: string, @Body() body: UpdatePaymentDto): Promise<Payment> {
    return this.service.updatePayment(id, body);
  }

  @CrudPatchDelete('Payment')
  @Roles('tenant', 'admin')
  deletePayment(@UuidParam() id: string): Promise<Payment> {
    return this.service.deletePayment(id);
  }

  @CrudRestore('Payment')
  @Roles('tenant', 'admin')
  restorePayment(@UuidParam() id: string): Promise<Payment> {
    return this.service.restorePayment(id);
  }
}
