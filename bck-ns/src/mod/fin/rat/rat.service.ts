import { Injectable } from '@nestjs/common';
import type { ExchangeRate } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseService, type PrismaDelegate } from '../../../utl/crud.service.js';
import type { FilterConfig } from '../../../utl/filter.js';
import type { CreateExchangeRateDto, UpdateExchangeRateDto } from './exchange-rate.dto.js';
import { EXCHANGE_RATE_FILTER_CONFIG } from './exchange-rate.filter.js';
import { prepareExchangeRateCreate, prepareExchangeRateUpdate } from './rat.util.js';

@Injectable()
export class ExchangeRateService extends BaseService<ExchangeRate, CreateExchangeRateDto, UpdateExchangeRateDto> {
  constructor(private readonly prisma: PrismaService) {
    super(prisma.exchangeRate as unknown as PrismaDelegate<ExchangeRate>, EXCHANGE_RATE_FILTER_CONFIG, 'ExchangeRate');
  }

  listExchangeRate = (query: Record<string, unknown>, filter?: FilterConfig) => this.list(query, filter);

  detailExchangeRate = (id: string, isActive = true) => this.detail(id, isActive);

  createExchangeRate = (dto: CreateExchangeRateDto) => this.create(dto, prepareExchangeRateCreate(this.prisma));

  updateExchangeRate = (id: string, dto: UpdateExchangeRateDto) => this.update(id, dto, prepareExchangeRateUpdate(this.prisma));

  deleteExchangeRate = (id: string) => this.delete(id);

  restoreExchangeRate = (id: string) => this.restore(id);
}
