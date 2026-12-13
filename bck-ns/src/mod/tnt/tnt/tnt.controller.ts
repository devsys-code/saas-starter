import { Body, Controller, Query, UseGuards, ValidationPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Tenant } from '../../../../generated/prisma/client.js';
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
import { Public, Roles } from '../../../utl/tenant.util.js';
import { CreateTenantDto, UpdateTenantDto } from './tenant.dto.js';
import { TenantService } from './tnt.service.js';

const listQueryPipe = new ValidationPipe({
  expectedType: PaginationQueryDto,
  transform: true,
  whitelist: false,
  forbidNonWhitelisted: false,
});

const detailQueryPipe = new DetailQueryPipe();

@ApiTags('Tenants')
@ApiBearerAuth()
@Roles('tenant')
@Controller('api/tenant')
export class TenantController {
  constructor(private readonly service: TenantService) {}

  @CrudList('Tenant')
  listTenant(@Query(listQueryPipe) query: PaginationQueryDto & Record<string, unknown>): Promise<PaginatedResult<Tenant>> {
    return this.service.listTenant(query);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @CrudCreate('Tenant')
  createTenant(@Body() body: CreateTenantDto): Promise<Tenant> {
    return this.service.createTenant(body);
  }

  @CrudDetail('Tenant')
  @ApiActiveQuery()
  detailTenant(@UuidParam() id: string, @Query(detailQueryPipe) query: DetailQuery): Promise<Tenant> {
    return this.service.detailTenant(id, query.isActive);
  }

  @CrudPatchUpdate('Tenant')
  updateTenant(@UuidParam() id: string, @Body() body: UpdateTenantDto): Promise<Tenant> {
    return this.service.updateTenant(id, body);
  }

  @CrudPatchDelete('Tenant')
  deleteTenant(@UuidParam() id: string): Promise<Tenant> {
    return this.service.deleteTenant(id);
  }

  @CrudRestore('Tenant')
  restoreTenant(@UuidParam() id: string): Promise<Tenant> {
    return this.service.restoreTenant(id);
  }
}
