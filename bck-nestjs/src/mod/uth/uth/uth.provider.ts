import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import type { User } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { activeUserWhere, userSelect } from '../../usr/usr/usr.util.js';

export type AuthUser = Omit<User, 'password'>;

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AuthUser;
  }
}

@Injectable()
export class JwtAuthProvider extends JwtBearerProvider<AuthUser> {
  constructor(
    private readonly prisma: PrismaService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this, { order: 1 });
  }

  validate({ sub }: JwtClaims): Promise<AuthUser | null> {
    if (!sub) return Promise.resolve(null);
    return this.prisma.user.findFirst({
      where: { id: sub, ...activeUserWhere },
      select: userSelect,
    });
  }
}
