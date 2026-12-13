import { AsyncLocalStorage } from 'node:async_hooks';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  SetMetadata,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import type { PrismaService } from '../prisma/prisma.service.js';
import { parseBool } from './filter.js';

export type RoleType = 'tenant' | 'admin' | 'member' | 'viewer';

export interface TenantContext {
  userId: string;
  tenantId: string;
  email: string;
  role: RoleType;
  requestedTenantId?: string;
}

const tenantStorage = new AsyncLocalStorage<TenantContext>();

export const getTenantContext = (): TenantContext | undefined => tenantStorage.getStore();

export const runWithTenantContext = <T>(ctx: TenantContext, fn: () => T): T =>
  tenantStorage.run(ctx, fn);

/** Binds the authenticated request's TenantContext to AsyncLocalStorage for the full RxJS stream. */
@Injectable()
export class TenantContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<{ tenantContext?: TenantContext }>();
    const tenantCtx = req?.tenantContext;
    if (!tenantCtx) {
      return next.handle();
    }
    return new Observable((subscriber) => {
      let sub: { unsubscribe: () => void } | undefined;
      runWithTenantContext(tenantCtx, () => {
        sub = next.handle().subscribe(subscriber);
      });
      return () => sub?.unsubscribe();
    });
  }
}

export const PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(PUBLIC_KEY, true);

export const ROLES_KEY = 'roles';
export const Roles = (...roles: RoleType[]) => SetMetadata(ROLES_KEY, roles);

export const resolveTenantScope = (ctx?: TenantContext): string | undefined => {
  if (!ctx) return undefined;
  if (ctx.role === 'tenant') {
    return ctx.requestedTenantId;
  }
  if (ctx.requestedTenantId && ctx.requestedTenantId !== ctx.tenantId) {
    throw new ForbiddenException('Cross-tenant access denied');
  }
  return ctx.tenantId;
};

export const enforceActiveAccess = (ctx: TenantContext | undefined, isActiveQuery: unknown): void => {
  if (!ctx) return;
  if (ctx.role === 'member' || ctx.role === 'viewer') {
    const normalized = typeof isActiveQuery === 'number' ? String(isActiveQuery) : isActiveQuery;
    if (parseBool(normalized) === false) {
      throw new ForbiddenException('Access to deleted records is restricted');
    }
  }
};

/** Ensures a referenced user exists, is active, and belongs to the resolved tenant. */
export const validateUserInTenant = async (
  prisma: PrismaService,
  userId: string,
  tenantId?: string,
): Promise<void> => {
  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      is_active: true,
      deleted_at: null,
      ...(tenantId ? { tenant_id: tenantId } : {}),
    },
  });
  if (!user) {
    throw new BadRequestException('user_id: not found or inactive');
  }
};
