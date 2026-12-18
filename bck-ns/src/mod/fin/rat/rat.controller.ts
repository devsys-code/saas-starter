import { Body, Controller, Query, ValidationPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { ExchangeRate } from '../../../../generated/prisma/client.js';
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
import { CreateExchangeRateDto, UpdateExchangeRateDto } from './exchange-rate.dto.js';
import { ExchangeRateService } from './rat.service.js';

const listQueryPipe = new ValidationPipe({
  expectedType: PaginationQueryDto,
  transform: true,
  whitelist: false,
  forbidNonWhitelisted: false,
});

const detailQueryPipe = new DetailQueryPipe();

@ApiTags('ExchangeRates')
@ApiBearerAuth()
@Controller('api/exchange-rate')
export class ExchangeRateController {
  constructor(private readonly service: ExchangeRateService) {}

  @CrudList('ExchangeRate')
  @Roles('tenant', 'admin', 'member', 'viewer')
  listExchangeRate(@Query(listQueryPipe) query: PaginationQueryDto & Record<string, unknown>): Promise<PaginatedResult<ExchangeRate>> {
    return this.service.listExchangeRate(query);
  }

  @CrudCreate('ExchangeRate')
  @Roles('tenant')
  createExchangeRate(@Body() body: CreateExchangeRateDto): Promise<ExchangeRate> {
    return this.service.createExchangeRate(body);
  }

  @CrudDetail('ExchangeRate')
  @ApiActiveQuery()
  @Roles('tenant', 'admin', 'member', 'viewer')
  detailExchangeRate(@UuidParam() id: string, @Query(detailQueryPipe) query: DetailQuery): Promise<ExchangeRate> {
    return this.service.detailExchangeRate(id, query.isActive);
  }

  @CrudPatchUpdate('ExchangeRate')
  @Roles('tenant')
  updateExchangeRate(@UuidParam() id: string, @Body() body: UpdateExchangeRateDto): Promise<ExchangeRate> {
    return this.service.updateExchangeRate(id, body);
  }

  @CrudPatchDelete('ExchangeRate')
  @Roles('tenant')
  deleteExchangeRate(@UuidParam() id: string): Promise<ExchangeRate> {
    return this.service.deleteExchangeRate(id);
  }

  @CrudRestore('ExchangeRate')
  @Roles('tenant')
  restoreExchangeRate(@UuidParam() id: string): Promise<ExchangeRate> {
    return this.service.restoreExchangeRate(id);
  }
}
