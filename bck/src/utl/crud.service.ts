import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type { AuthenticationContext } from '@nestjs/authentication';
import { UserRole } from '../../generated/prisma/enums.js';
import type { AuthUser } from '../mod/uth/uth/uth.provider.js';
import {
  buildActiveFilter,
  handlePrismaError,
} from '../prisma/prisma-error.util.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import type { BaseFilter } from './base.filter.js';
import {
  buildDateFilter,
  buildDynamicWhere,
  buildSearchFilter,
  type FilterConfig,
} from './filter.util.js';
import { buildOrderBy } from './ordering.util.js';
import {
  buildPaginatedResult,
  getPaginationParams,
  type PaginatedResult,
  type PaginationQueryDto,
} from './table.util.js';

export type PrismaTx = Parameters<Parameters<PrismaService['$transaction']>[0]>[0];

export interface CrudDelegate<TModel> {
  findMany(args: Record<string, unknown>): Promise<TModel[]>;
  count(args: Record<string, unknown>): Promise<number>;
  findFirst(args: Record<string, unknown>): Promise<TModel | null>;
  create(args: Record<string, unknown>): Promise<TModel>;
  update(args: Record<string, unknown>): Promise<TModel>;
}

export interface CrudConfig<TModel> extends FilterConfig {
  entityName: string;
  modelName?: keyof PrismaTx;
  delegate: unknown;
  orderFields: readonly string[];
  select?: Record<string, boolean>;
  prisma?: PrismaService;
  authContext?: AuthenticationContext;
  tenantScope?: boolean;
  tenantWhere?: (user: AuthUser) => Record<string, unknown>;
  transformCreate?: (dto: Record<string, unknown>) => Promise<Record<string, unknown>> | Record<string, unknown>;
  transformUpdate?: (dto: Record<string, unknown>) => Promise<Record<string, unknown>> | Record<string, unknown>;
  afterWrite?: (tx: PrismaTx, record: TModel, rawDto: Record<string, unknown>) => Promise<void>;
  /** Valida referencias (FK) y reglas de rol antes de escribir; lanza 400/403. */
  validateWrite?: (data: Record<string, unknown>, ctx: WriteContext) => Promise<void> | void;
}

export interface WriteContext {
  user: AuthUser | null;
  isCreate: boolean;
  id?: string;
}

/** Mantiene coherentes is_active y deleted_at (evita registros "en limbo"). */
export const syncActiveFlags = (
  data: Record<string, unknown>,
): Record<string, unknown> => {
  if (data.is_active === false) return { ...data, deleted_at: new Date() };
  if (data.is_active === true) return { ...data, deleted_at: null };
  return data;
};

export abstract class BaseCrudService<
  TModel,
  TFilter extends BaseFilter = BaseFilter,
> {
  private readonly cfg: CrudConfig<TModel>;

  constructor(cfg: CrudConfig<TModel>) {
    this.cfg = cfg;
  }

  private get delegate(): CrudDelegate<TModel> {
    return this.cfg.delegate as CrudDelegate<TModel>;
  }

  private get isTenantScoped(): boolean {
    return Boolean(this.cfg.tenantScope || this.cfg.tenantWhere);
  }

  private getTenantScope(): Record<string, unknown> {
    const user = this.cfg.authContext?.user;
    // Fail-closed: un servicio con alcance por tenant nunca consulta sin usuario.
    if (!user && this.isTenantScoped) {
      throw new UnauthorizedException('Authentication required');
    }
    if (!user || user.role === UserRole.tenant) return {};
    if (this.cfg.tenantWhere) return this.cfg.tenantWhere(user);
    if (this.cfg.tenantScope) return { tenant_id: user.tenant_id };
    return {};
  }

  private applyTenantToData(
    data: Record<string, unknown>,
    isCreate: boolean,
  ): Record<string, unknown> {
    if (!this.cfg.tenantScope || !this.cfg.authContext) return data;
    const user = this.cfg.authContext.user;
    if (!user) return data;

    if (user.role === UserRole.tenant) {
      if (isCreate && !data.tenant_id) {
        throw new BadRequestException('tenant_id is required');
      }
      return data;
    }

    if (isCreate) {
      return { ...data, tenant_id: user.tenant_id };
    }

    const { tenant_id: _, ...rest } = data;
    return rest;
  }

  async list(
    query: PaginationQueryDto,
    dto: TFilter = {} as TFilter,
    extraWhere?: Record<string, unknown>,
  ): Promise<PaginatedResult<TModel>> {
    const raw = dto as unknown as Record<string, unknown>;
    const createdAt = buildDateFilter(
      dto.created_at,
      dto.created_at_from,
      dto.created_at_to,
    );
    const searchOr = buildSearchFilter(dto.search, this.cfg.stringFields ?? []);
    const where: Record<string, unknown> = {
      ...buildActiveFilter(dto.is_active ?? true),
      ...(createdAt ? { created_at: createdAt } : {}),
      ...buildDynamicWhere(raw, {
        ...this.cfg,
        idFields: ['id', ...(this.cfg.idFields ?? [])],
      }),
      ...(searchOr ? { OR: searchOr } : {}),
      ...extraWhere,
      // El alcance por tenant va al final para que ningún filtro lo sobrescriba.
      ...this.getTenantScope(),
    };

    const orderBy = buildOrderBy(
      dto.order_by,
      dto.order_dir ?? 'asc',
      this.cfg.orderFields,
    );
    const { page, size, skip, take } = getPaginationParams(query);
    const selectOpt = this.cfg.select ? { select: this.cfg.select } : {};

    const [results, count] = await Promise.all([
      this.delegate.findMany({
        where,
        orderBy,
        ...(skip !== undefined ? { skip } : {}),
        ...(take !== undefined ? { take } : {}),
        ...selectOpt,
      }),
      this.delegate.count({ where }),
    ]);

    return buildPaginatedResult(results, count, page, size);
  }

  async detail(id: string, isActive = true): Promise<TModel> {
    const record = await this.delegate.findFirst({
      where: {
        id,
        ...buildActiveFilter(isActive),
        ...this.getTenantScope(),
      },
      ...(this.cfg.select ? { select: this.cfg.select } : {}),
    });
    if (!record) {
      throw new NotFoundException(`${this.cfg.entityName} #${id} not found`);
    }
    return record;
  }

  async create(dto: object): Promise<TModel> {
    const raw = dto as Record<string, unknown>;
    const transformed = this.cfg.transformCreate
      ? await this.cfg.transformCreate(raw)
      : { ...raw, is_active: raw.is_active ?? true };
    const data = syncActiveFlags(this.applyTenantToData(transformed, true));
    await this.cfg.validateWrite?.(data, {
      user: this.cfg.authContext?.user ?? null,
      isCreate: true,
    });
    const selectOpt = this.cfg.select ? { select: this.cfg.select } : {};

    try {
      if (this.cfg.afterWrite && this.cfg.prisma && this.cfg.modelName) {
        const modelName = this.cfg.modelName;
        const afterWrite = this.cfg.afterWrite;
        return await this.cfg.prisma.$transaction(async (tx) => {
          const txDelegate = tx[modelName] as unknown as CrudDelegate<TModel>;
          const record = await txDelegate.create({ data, ...selectOpt });
          await afterWrite(tx, record, raw);
          return record;
        });
      }
      return await this.delegate.create({ data, ...selectOpt });
    } catch (error) {
      return handlePrismaError(error, this.cfg.entityName);
    }
  }

  async update(id: string, dto: object): Promise<TModel> {
    const raw = dto as Record<string, unknown>;
    const transformed = this.cfg.transformUpdate
      ? await this.cfg.transformUpdate(raw)
      : raw;
    const data = syncActiveFlags(this.applyTenantToData(transformed, false));
    const selectOpt = this.cfg.select ? { select: this.cfg.select } : {};
    const where = { id, deleted_at: null, ...this.getTenantScope() };
    await this.cfg.validateWrite?.(data, {
      user: this.cfg.authContext?.user ?? null,
      isCreate: false,
      id,
    });

    try {
      if (this.cfg.afterWrite && this.cfg.prisma && this.cfg.modelName) {
        const modelName = this.cfg.modelName;
        const afterWrite = this.cfg.afterWrite;
        return await this.cfg.prisma.$transaction(async (tx) => {
          const txDelegate = tx[modelName] as unknown as CrudDelegate<TModel>;
          const record = await txDelegate.update({
            where,
            data,
            ...selectOpt,
          });
          await afterWrite(tx, record, raw);
          return record;
        });
      }
      return await this.delegate.update({
        where,
        data,
        ...selectOpt,
      });
    } catch (error) {
      return handlePrismaError(error, this.cfg.entityName);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.delegate.update({
        where: {
          id,
          is_active: true,
          deleted_at: null,
          ...this.getTenantScope(),
        },
        data: { is_active: false, deleted_at: new Date() },
      });
    } catch (error) {
      handlePrismaError(error, this.cfg.entityName);
    }
  }

  async restore(id: string): Promise<TModel> {
    try {
      return await this.delegate.update({
        where: {
          id,
          is_active: false,
          deleted_at: { not: null },
          ...this.getTenantScope(),
        },
        data: { is_active: true, deleted_at: null },
        ...(this.cfg.select ? { select: this.cfg.select } : {}),
      });
    } catch (error) {
      return handlePrismaError(error, this.cfg.entityName);
    }
  }
}
