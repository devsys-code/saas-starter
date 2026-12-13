import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../prisma/prisma.service.js';
import { verifyJwt } from './security.util.js';
import { PUBLIC_KEY, ROLES_KEY, type RoleType, type TenantContext } from './tenant.util.js';

interface AuthRequest {
  headers: Record<string, string | string[] | undefined>;
  tenantContext?: TenantContext;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<AuthRequest>();
    const authHeader = req.headers.authorization;
    const rawAuth = Array.isArray(authHeader) ? authHeader[0] : authHeader;
    if (!rawAuth || !rawAuth.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    const token = rawAuth.slice(7).trim();
    const claims = verifyJwt(token);
    if (!claims) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    const headerTenant = req.headers['x-tenant-id'];
    const requestedTenantId = Array.isArray(headerTenant) ? headerTenant[0] : headerTenant;
    if (requestedTenantId !== undefined && !UUID_RE.test(requestedTenantId)) {
      throw new ForbiddenException('Invalid X-Tenant-ID header');
    }

    const prismaClient = this.prisma as unknown as {
      user?: {
        findFirst: (args: Record<string, unknown>) => Promise<{
          id: string;
          tenant_id: string;
          role: RoleType;
          is_active: boolean;
          tenant?: { is_active: boolean; deleted_at: Date | null };
        } | null>;
      };
    };

    let ctx: TenantContext;
    if (typeof prismaClient?.user?.findFirst === 'function') {
      const dbUser = await prismaClient.user.findFirst({
        where: { id: claims.sub, is_active: true, deleted_at: null },
        include: { tenant: true },
      });
      if (!dbUser || !dbUser.tenant?.is_active || dbUser.tenant.deleted_at !== null) {
        throw new UnauthorizedException('User or tenant is inactive');
      }
      ctx = {
        userId: dbUser.id,
        tenantId: dbUser.tenant_id,
        email: claims.email,
        role: dbUser.role,
        requestedTenantId,
      };
    } else {
      ctx = {
        userId: claims.sub,
        tenantId: claims.tenant_id,
        email: claims.email,
        role: claims.role,
        requestedTenantId,
      };
    }

    if (ctx.role !== 'tenant' && requestedTenantId && requestedTenantId !== ctx.tenantId) {
      throw new ForbiddenException('Cross-tenant access denied');
    }

    req.tenantContext = ctx;
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const requiredRoles = this.reflector.getAllAndOverride<RoleType[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const req = context.switchToHttp().getRequest<AuthRequest>();
    const role = req.tenantContext?.role;
    if (!role || !requiredRoles.includes(role)) {
      throw new ForbiddenException('Insufficient role permissions');
    }
    return true;
  }
}
