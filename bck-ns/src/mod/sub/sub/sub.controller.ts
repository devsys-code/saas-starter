import { Body, Controller, Query, ValidationPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Subscription } from '../../../../generated/prisma/client.js';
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
import { CreateSubscriptionDto, UpdateSubscriptionDto } from './subscription.dto.js';
import { SubscriptionService } from './sub.service.js';

const listQueryPipe = new ValidationPipe({
  expectedType: PaginationQueryDto,
  transform: true,
  whitelist: false,
  forbidNonWhitelisted: false,
});

const detailQueryPipe = new DetailQueryPipe();

@ApiTags('Subscriptions')
@ApiBearerAuth()
@Controller('api/subscription')
export class SubscriptionController {
  constructor(private readonly service: SubscriptionService) {}

  @CrudList('Subscription')
  @Roles('tenant', 'admin', 'member', 'viewer')
  listSubscription(@Query(listQueryPipe) query: PaginationQueryDto & Record<string, unknown>): Promise<PaginatedResult<Subscription>> {
    return this.service.listSubscription(query);
  }

  @CrudCreate('Subscription')
  @Roles('tenant', 'admin')
  createSubscription(@Body() body: CreateSubscriptionDto): Promise<Subscription> {
    return this.service.createSubscription(body);
  }

  @CrudDetail('Subscription')
  @ApiActiveQuery()
  @Roles('tenant', 'admin', 'member', 'viewer')
  detailSubscription(@UuidParam() id: string, @Query(detailQueryPipe) query: DetailQuery): Promise<Subscription> {
    return this.service.detailSubscription(id, query.isActive);
  }

  @CrudPatchUpdate('Subscription')
  @Roles('tenant', 'admin')
  updateSubscription(@UuidParam() id: string, @Body() body: UpdateSubscriptionDto): Promise<Subscription> {
    return this.service.updateSubscription(id, body);
  }

  @CrudPatchDelete('Subscription')
  @Roles('tenant', 'admin')
  deleteSubscription(@UuidParam() id: string): Promise<Subscription> {
    return this.service.deleteSubscription(id);
  }

  @CrudRestore('Subscription')
  @Roles('tenant', 'admin')
  restoreSubscription(@UuidParam() id: string): Promise<Subscription> {
    return this.service.restoreSubscription(id);
  }
}
