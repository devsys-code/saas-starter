import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { v7 as uuidv7 } from 'uuid';
import { buildActiveFilter } from '../prisma/prisma-error.util.js';
import { buildOrderBy, buildWhere, type FilterConfig } from './filter.js';
import { getPaginationParams, type PaginatedResult, type PaginationQueryDto } from './table.util.js';
import { enforceActiveAccess, getTenantContext, resolveTenantScope } from './tenant.util.js';

export type { PaginatedResult } from './table.util.js';

export interface PrismaDelegate<T> {
  count(args: Record<string, unknown>): Promise<number>;
  findMany(args: Record<string, unknown>): Promise<T[]>;
  findFirst(args: Record<string, unknown>): Promise<T | null>;
  create(args: Record<string, unknown>): Promise<T>;
  update(args: Record<string, unknown>): Promise<T>;
  updateMany(args: Record<string, unknown>): Promise<{ count: number }>;
}

export interface TenantScopeConfig {
  tenantPath?: string[];
  memberField?: string;
  injectTenant?: boolean;
  injectMemberOnCreate?: boolean;
  omit?: Record<string, boolean>;
  include?: Record<string, unknown>;
}

export type TransformHook<TInput> = (input: TInput) => Promise<Record<string, unknown>> | Record<string, unknown>;

const buildNestedWhere = (path: string[], value: unknown): Record<string, unknown> => {
  if (path.length === 1) return { [path[0]]: value };
  return { [path[0]]: buildNestedWhere(path.slice(1), value) };
};

const mergeWhere = (
  base: Record<string, unknown>,
  scope: Record<string, unknown>[],
): Record<string, unknown> => {
  const parts = [...scope, ...(Object.keys(base).length > 0 ? [base] : [])];
  if (parts.length === 0) return {};
  if (parts.length === 1) return parts[0];
  return { AND: parts };
};

export class BaseService<T, TCreate extends object, TUpdate extends object> {
  constructor(
    protected readonly delegate: PrismaDelegate<T>,
    protected readonly filterConfig: FilterConfig,
    protected readonly entityName = 'Record',
    protected readonly scopeConfig?: TenantScopeConfig,
  ) {}

  protected buildScopeParts(): Record<string, unknown>[] {
    if (!this.scopeConfig) return [];
    const ctx = getTenantContext();
    if (!ctx) {
      throw new UnauthorizedException('Tenant context not resolved');
    }
    const parts: Record<string, unknown>[] = [];
    if (this.scopeConfig.tenantPath?.length) {
      const tenantId = resolveTenantScope(ctx);
      if (tenantId) {
        parts.push(buildNestedWhere(this.scopeConfig.tenantPath, tenantId));
      }
    }
    if (ctx.role === 'member' && this.scopeConfig.memberField) {
      parts.push({ [this.scopeConfig.memberField]: ctx.userId });
    }
    return parts;
  }

  list = async (
    query: PaginationQueryDto & Record<string, unknown>,
    filter?: FilterConfig,
  ): Promise<PaginatedResult<T>> => {
    const ctx = getTenantContext();
    if (this.scopeConfig && !ctx) {
      throw new UnauthorizedException('Tenant context not resolved');
    }
    enforceActiveAccess(ctx, query.is_active);
    const activeFilter = filter ?? this.filterConfig;
    const userWhere = buildWhere(query, activeFilter);
    const hasIsActive = query.is_active !== undefined && query.is_active !== '';
    const activeBaseWhere = hasIsActive
      ? userWhere
      : Object.keys(userWhere).length > 0
        ? { AND: [buildActiveFilter(true), userWhere] }
        : buildActiveFilter(true);
    const where = mergeWhere(activeBaseWhere, this.buildScopeParts());
    const orderBy = buildOrderBy(query.ordering, activeFilter);
    const { page, size, skip, take } = getPaginationParams(query);
    const omit = this.scopeConfig?.omit;
    const include = this.scopeConfig?.include;

    const [count, results] = await Promise.all([
      this.delegate.count({ where }),
      this.delegate.findMany({
        where,
        orderBy,
        ...(skip !== undefined ? { skip } : {}),
        ...(take !== undefined ? { take } : {}),
        ...(omit ? { omit } : {}),
        ...(include ? { include } : {}),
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
    const ctx = getTenantContext();
    if (this.scopeConfig && !ctx) {
      throw new UnauthorizedException('Tenant context not resolved');
    }
    enforceActiveAccess(ctx, isActive);
    const base = isActive !== undefined ? { id, ...buildActiveFilter(isActive) } : { id };
    const where = mergeWhere(base, this.buildScopeParts());
    const omit = this.scopeConfig?.omit;
    const include = this.scopeConfig?.include;
    const item = await this.delegate.findFirst({ where, ...(omit ? { omit } : {}), ...(include ? { include } : {}) });
    if (!item) {
      throw new NotFoundException(`${this.entityName} not found`);
    }
    return item;
  };

  create = async (input: TCreate, beforeCreate?: TransformHook<TCreate>): Promise<T> => {
    const ctx = getTenantContext();
    if (this.scopeConfig && !ctx) {
      throw new UnauthorizedException('Tenant context not resolved');
    }
    const resolved = beforeCreate ? await beforeCreate(input) : input;
    const data: Record<string, unknown> = { id: uuidv7(), ...resolved };
    if (ctx && this.scopeConfig?.injectTenant) {
      const targetTenant = ctx.role === 'tenant' ? ((data.tenant_id as string | undefined) ?? ctx.tenantId) : ctx.tenantId;
      data.tenant_id = targetTenant;
    }
    if (ctx && ctx.role === 'member' && this.scopeConfig?.injectMemberOnCreate && this.scopeConfig.memberField) {
      data[this.scopeConfig.memberField] = ctx.userId;
    }
    const omit = this.scopeConfig?.omit;
    return this.delegate.create({ data, ...(omit ? { omit } : {}) });
  };

  update = async (id: string, input: TUpdate, beforeUpdate?: TransformHook<TUpdate>): Promise<T> => {
    const resolved = beforeUpdate ? await beforeUpdate(input) : input;
    const data = Object.fromEntries(Object.entries(resolved).filter(([, value]) => value !== undefined));
    if (Object.keys(data).length === 0) {
      return this.detail(id, true);
    }
    const where = mergeWhere({ id, ...buildActiveFilter(true) }, this.buildScopeParts());
    const { count } = await this.delegate.updateMany({ where, data });
    if (count === 0) {
      throw new NotFoundException(`${this.entityName} not found`);
    }
    return this.detail(id, true);
  };

  delete = async (id: string): Promise<T> => {
    const where = mergeWhere({ id, ...buildActiveFilter(true) }, this.buildScopeParts());
    const { count } = await this.delegate.updateMany({
      where,
      data: { is_active: false, deleted_at: new Date() },
    });
    if (count === 0) {
      throw new NotFoundException(`${this.entityName} not found`);
    }
    return this.detail(id, false);
  };

  restore = async (id: string): Promise<T> => {
    const where = mergeWhere({ id, ...buildActiveFilter(false) }, this.buildScopeParts());
    const { count } = await this.delegate.updateMany({
      where,
      data: { is_active: true, deleted_at: null },
    });
    if (count === 0) {
      throw new NotFoundException(`${this.entityName} not found`);
    }
    return this.detail(id, true);
  };
}
