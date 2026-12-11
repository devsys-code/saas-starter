import { NotFoundException } from '@nestjs/common';
import { buildActiveFilter } from '../prisma/prisma-error.util.js';
import { buildGenericPrismaOrderBy, buildGenericPrismaWhere, type GenericFilterConfig } from './filter.js';
import { getPaginationParams, type PaginatedResult, type PaginationQueryDto } from './table.util.js';
import { v7 as uuidv7 } from 'uuid';

export type { PaginatedResult } from './table.util.js';

export interface PrismaDelegate<T> {
  count(args: Record<string, unknown>): Promise<number>;
  findMany(args: Record<string, unknown>): Promise<T[]>;
  findFirst(args: Record<string, unknown>): Promise<T | null>;
  create(args: Record<string, unknown>): Promise<T>;
  update(args: Record<string, unknown>): Promise<T>;
  updateMany(args: Record<string, unknown>): Promise<{ count: number }>;
}

export class BaseCrudService<T, TCreate extends object, TUpdate extends object> {
  constructor(
    protected readonly delegate: PrismaDelegate<T>,
    protected readonly filterConfig: GenericFilterConfig,
    protected readonly entityName = 'Record',
  ) {}

  list = async (query: PaginationQueryDto & Record<string, unknown>, filter?: GenericFilterConfig): Promise<PaginatedResult<T>> => {
    const activeFilter = filter ?? this.filterConfig;
    const userWhere = buildGenericPrismaWhere(query, activeFilter);
    const hasIsActive = query.is_active !== undefined && query.is_active !== '';
    const where = hasIsActive
      ? userWhere
      : Object.keys(userWhere).length > 0
        ? { AND: [buildActiveFilter(true), userWhere] }
        : buildActiveFilter(true);
    const orderBy = buildGenericPrismaOrderBy(query.ordering, activeFilter);
    const { page, size, skip, take } = getPaginationParams(query);

    const [count, results] = await Promise.all([
      this.delegate.count({ where }),
      this.delegate.findMany({
        where,
        orderBy,
        ...(skip !== undefined ? { skip } : {}),
        ...(take !== undefined ? { take } : {}),
      }),
    ]);

    if (size === 0) {
      return {
        count,
        page: 1,
        size: 0,
        next: null,
        previous: null,
        first: 1,
        last: 1,
        results,
      };
    }

    const totalPages = count > 0 ? Math.ceil(count / size) : 0;
    return {
      count,
      page,
      size,
      next: page < totalPages ? page + 1 : null,
      previous: page > 1 && totalPages > 0 ? Math.min(page - 1, totalPages) : null,
      first: totalPages > 0 ? 1 : null,
      last: totalPages > 0 ? totalPages : null,
      results,
    };
  };

  detail = async (id: string, isActive?: boolean): Promise<T> => {
    const where = isActive !== undefined ? { id, ...buildActiveFilter(isActive) } : { id };
    const item = await this.delegate.findFirst({ where });
    if (!item) {
      throw new NotFoundException(`${this.entityName} not found`);
    }
    return item;
  };

  create = async (input: TCreate): Promise<T> => {
    return this.delegate.create({
      data: { id: uuidv7(), ...input },
    });
  };

  update = async (id: string, input: TUpdate): Promise<T> => {
    const data = Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined));
    if (Object.keys(data).length === 0) {
      return this.detail(id, true);
    }
    const { count } = await this.delegate.updateMany({
      where: { id, ...buildActiveFilter(true) },
      data,
    });
    if (count === 0) {
      throw new NotFoundException(`${this.entityName} not found`);
    }
    return this.detail(id, true);
  };

  delete = async (id: string): Promise<T> => {
    const { count } = await this.delegate.updateMany({
      where: { id, ...buildActiveFilter(true) },
      data: { is_active: false, deleted_at: new Date() },
    });
    if (count === 0) {
      throw new NotFoundException(`${this.entityName} not found`);
    }
    return this.detail(id, false);
  };

  restore = async (id: string): Promise<T> => {
    const { count } = await this.delegate.updateMany({
      where: { id, ...buildActiveFilter(false) },
      data: { is_active: true, deleted_at: null },
    });
    if (count === 0) {
      throw new NotFoundException(`${this.entityName} not found`);
    }
    return this.detail(id, true);
  };
}
