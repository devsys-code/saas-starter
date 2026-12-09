import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { activeUserWhere } from '../../usr/usr/usr.util.js';
import type { LoginDto } from './auth.dto.js';

@Injectable()
export class UthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async login(dto: LoginDto) {
    // El email es único por tenant (no global): sin tenant_id se prueban las
    // cuentas candidatas y se usa la primera cuya contraseña coincida.
    const candidates = await this.prisma.user.findMany({
      where: {
        email: dto.email,
        ...(dto.tenant_id ? { tenant_id: dto.tenant_id } : {}),
        ...activeUserWhere,
      },
      select: { id: true, password: true },
      orderBy: { created_at: 'asc' },
      take: 5,
    });

    if (candidates.length === 0) {
      // Igual se verifica para no revelar por tiempo de respuesta si el email existe.
      await this.passwordHasher.verify(dto.password, undefined);
      throw new UnauthorizedException('Invalid email or password');
    }

    for (const found of candidates) {
      if (await this.passwordHasher.verify(dto.password, found.password)) {
        return this.tokens.issue(found.id, { method: 'password' });
      }
    }
    throw new UnauthorizedException('Invalid email or password');
  }

  refresh = (refreshToken: string) => this.tokens.refresh(refreshToken);

  logout = (refreshToken: string) => this.tokens.revoke(refreshToken);

  myTenant = (tenantId: string) =>
    this.prisma.tenant.findFirst({
      where: { id: tenantId, is_active: true },
    });
}
