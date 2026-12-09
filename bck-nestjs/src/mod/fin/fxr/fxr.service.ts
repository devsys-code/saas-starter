import { Injectable } from '@nestjs/common';
import type { ExchangeRate } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseCrudService } from '../../../utl/crud.service.js';
import type { PaginationQueryDto } from '../../../utl/table.util.js';
import {
  CreateExchangeRateDto,
  FilterExchangeRateDto,
  LatestExchangeRateQueryDto,
  UpdateExchangeRateDto,
} from './exchange-rate.dto.js';
import {
  mapExchangeRateDates,
  resolveLatestExchangeRate,
  validateExchangeRateWrite,
} from './fxr.util.js';

@Injectable()
export class FxrService extends BaseCrudService<
  ExchangeRate,
  FilterExchangeRateDto
> {
  constructor(private readonly prisma: PrismaService) {
    super({
      entityName: 'ExchangeRate',
      delegate: prisma.exchangeRate,
      idFields: ['from_currency_id', 'to_currency_id'],
      stringFields: ['source'],
      numberFields: ['rate'],
      dateFields: ['effective_at'],
      orderFields: [
        'id',
        'from_currency_id',
        'to_currency_id',
        'rate',
        'effective_at',
        'source',
        'is_active',
        'created_at',
        'updated_at',
        'deleted_at',
      ],
      transformCreate: mapExchangeRateDates,
      transformUpdate: mapExchangeRateDates,
      validateWrite: (data, ctx) => validateExchangeRateWrite(prisma, data, ctx),
    });
  }

  listExchangeRate = (
    query: PaginationQueryDto,
    filter?: FilterExchangeRateDto,
  ) => this.list(query, filter);

  detailExchangeRate = (id: string, isActive = true) =>
    this.detail(id, isActive);

  createExchangeRate = (dto: CreateExchangeRateDto) => this.create(dto);

  updateExchangeRate = (id: string, dto: UpdateExchangeRateDto) =>
    this.update(id, dto);

  deleteExchangeRate = (id: string) => this.delete(id);

  restoreExchangeRate = (id: string) => this.restore(id);

  latestExchangeRate = (query: LatestExchangeRateQueryDto) =>
    resolveLatestExchangeRate(
      this.prisma,
      query.from,
      query.to,
      query.at ? new Date(query.at) : undefined,
    );
}
