import { Injectable } from '@nestjs/common';
import type { Currency } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseService, type PrismaDelegate } from '../../../utl/crud.service.js';
import type { FilterConfig } from '../../../utl/filter.js';
import { prepareCurrencyCreate, prepareCurrencyUpdate } from './cur.util.js';
import type { CreateCurrencyDto, UpdateCurrencyDto } from './currency.dto.js';
import { CURRENCY_FILTER_CONFIG } from './currency.filter.js';

@Injectable()
export class CurrencyService extends BaseService<Currency, CreateCurrencyDto, UpdateCurrencyDto> {
  constructor(private readonly prisma: PrismaService) {
    super(prisma.currency as unknown as PrismaDelegate<Currency>, CURRENCY_FILTER_CONFIG, 'Currency');
  }

  listCurrency = (query: Record<string, unknown>, filter?: FilterConfig) => this.list(query, filter);

  detailCurrency = (id: string, isActive = true) => this.detail(id, isActive);

  createCurrency = (dto: CreateCurrencyDto) => this.create(dto, prepareCurrencyCreate);

  updateCurrency = (id: string, dto: UpdateCurrencyDto) => this.update(id, dto, prepareCurrencyUpdate);

  deleteCurrency = (id: string) => this.delete(id);

  restoreCurrency = (id: string) => this.restore(id);
}
