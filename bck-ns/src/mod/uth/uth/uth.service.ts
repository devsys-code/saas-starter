import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { hashPassword, signJwt, verifyPassword } from '../../../utl/security.util.js';
import type { TenantContext } from '../../../utl/tenant.util.js';
import type { LoginDto } from './uth.dto.js';

const DUMMY_PASSWORD_HASH = hashPassword('dummy-constant-password-for-timing');

@Injectable()
export class UthService {
  constructor(private readonly prisma: PrismaService) {}

  login = async (dto: LoginDto) => {
    const email = dto.email.trim().toLowerCase();
    const slug = dto.tenant_slug?.trim().toLowerCase();

    const users = await this.prisma.user.findMany({
      where: {
        email,
        is_active: true,
        deleted_at: null,
        tenant: {
          is_active: true,
          deleted_at: null,
          ...(slug ? { slug } : {}),
        },
      },
      include: { tenant: true, person: true },
      take: 10,
    });

    if (users.length === 0) {
      verifyPassword(dto.password, DUMMY_PASSWORD_HASH);
      throw new UnauthorizedException('Invalid credentials');
    }

    const matched = users.filter((u) => verifyPassword(dto.password, u.password));
    if (matched.length !== 1) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const user = matched[0];

    const access_token = signJwt({
      sub: user.id,
      tenant_id: user.tenant_id,
      email: user.email,
      role: user.role,
    });

    return {
      access_token,
      token_type: 'Bearer',
      tenant: user.tenant,
      user: {
        id: user.id,
        tenant_id: user.tenant_id,
        email: user.email,
        role: user.role,
        is_active: user.is_active,
        person: user.person,
      },
    };
  };

  logout = async () => ({ ok: true, message: 'Logged out' });

  me = async (ctx: TenantContext) => {
    const user = await this.prisma.user.findFirst({
      where: { id: ctx.userId, is_active: true, deleted_at: null },
      include: { tenant: true, person: true },
    });
    if (!user || !user.tenant?.is_active || user.tenant.deleted_at !== null) {
      throw new UnauthorizedException('User or tenant is inactive');
    }
    return {
      tenant: user.tenant,
      user: {
        id: user.id,
        tenant_id: user.tenant_id,
        email: user.email,
        role: user.role,
        is_active: user.is_active,
        person: user.person,
      },
    };
  };
}
