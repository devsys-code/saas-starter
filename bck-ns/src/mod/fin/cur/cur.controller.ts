import { Body, Controller, Query, ValidationPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Currency } from '../../../../generated/prisma/client.js';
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
import { CreateCurrencyDto, UpdateCurrencyDto } from './currency.dto.js';
import { CurrencyService } from './cur.service.js';

const listQueryPipe = new ValidationPipe({
  expectedType: PaginationQueryDto,
  transform: true,
  whitelist: false,
  forbidNonWhitelisted: false,
});

const detailQueryPipe = new DetailQueryPipe();

@ApiTags('Currencies')
@ApiBearerAuth()
@Controller('api/currency')
export class CurrencyController {
  constructor(private readonly service: CurrencyService) {}

  @CrudList('Currency')
  @Roles('tenant', 'admin', 'member', 'viewer')
  listCurrency(@Query(listQueryPipe) query: PaginationQueryDto & Record<string, unknown>): Promise<PaginatedResult<Currency>> {
    return this.service.listCurrency(query);
  }

  @CrudCreate('Currency')
  @Roles('tenant')
  createCurrency(@Body() body: CreateCurrencyDto): Promise<Currency> {
    return this.service.createCurrency(body);
  }

  @CrudDetail('Currency')
  @ApiActiveQuery()
  @Roles('tenant', 'admin', 'member', 'viewer')
  detailCurrency(@UuidParam() id: string, @Query(detailQueryPipe) query: DetailQuery): Promise<Currency> {
    return this.service.detailCurrency(id, query.isActive);
  }

  @CrudPatchUpdate('Currency')
  @Roles('tenant')
  updateCurrency(@UuidParam() id: string, @Body() body: UpdateCurrencyDto): Promise<Currency> {
    return this.service.updateCurrency(id, body);
  }

  @CrudPatchDelete('Currency')
  @Roles('tenant')
  deleteCurrency(@UuidParam() id: string): Promise<Currency> {
    return this.service.deleteCurrency(id);
  }

  @CrudRestore('Currency')
  @Roles('tenant')
  restoreCurrency(@UuidParam() id: string): Promise<Currency> {
    return this.service.restoreCurrency(id);
  }
}
