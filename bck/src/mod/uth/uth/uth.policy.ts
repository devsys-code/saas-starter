import { Policy, type PolicyBefore } from '@nestjs/authorization';
import { UserRole } from '../../../../generated/prisma/enums.js';
import type { AuthUser } from './uth.provider.js';

@Policy()
export class AppPolicy implements PolicyBefore<AuthUser> {
  before(user: AuthUser | null): boolean | undefined {
    if (user?.role === UserRole.tenant) return true;
  }

  tenantOnly(): boolean {
    return false;
  }

  adminOnly(user: AuthUser | null): boolean {
    return user?.role === UserRole.admin;
  }

  write(user: AuthUser | null): boolean {
    return (
      user?.role === UserRole.admin || user?.role === UserRole.member
    );
  }

  read(user: AuthUser | null): boolean {
    return !!user;
  }
}
