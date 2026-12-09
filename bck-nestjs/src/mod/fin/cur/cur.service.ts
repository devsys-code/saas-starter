import { Injectable } from '@nestjs/common';
import type { Currency } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseCrudService } from '../../../utl/crud.service.js';
import type { PaginationQueryDto } from '../../../utl/table.util.js';
import { normalizeCurrency, validateCurrencyWrite } from './cur.util.js';
import {
  CreateCurrencyDto,
  FilterCurrencyDto,
  UpdateCurrencyDto,
} from './currency.dto.js';

@Injectable()
export class CurService extends BaseCrudService<Currency, FilterCurrencyDto> {
  constructor(prisma: PrismaService) {
    super({
      entityName: 'Currency',
      delegate: prisma.currency,
      stringFields: ['name'],
      exactFields: ['code', 'is_base', 'allows_subscription'],
      orderFields: [
        'id',
        'code',
        'name',
        'decimals',
        'is_base',
        'allows_subscription',
        'is_active',
        'created_at',
        'updated_at',
        'deleted_at',
      ],
      transformCreate: normalizeCurrency,
      transformUpdate: normalizeCurrency,
      validateWrite: (data, ctx) => validateCurrencyWrite(prisma, data, ctx),
    });
  }

  listCurrency = (query: PaginationQueryDto, filter?: FilterCurrencyDto) =>
    this.list(query, filter);

  detailCurrency = (id: string, isActive = true) => this.detail(id, isActive);

  createCurrency = (dto: CreateCurrencyDto) => this.create(dto);

  updateCurrency = (id: string, dto: UpdateCurrencyDto) => this.update(id, dto);

  deleteCurrency = (id: string) => this.delete(id);

  restoreCurrency = (id: string) => this.restore(id);
}
