import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthenticationContext, PasswordHasher } from '@nestjs/authentication';
import type { Person } from '../../../../generated/prisma/client.js';
import { UserRole } from '../../../../generated/prisma/enums.js';
import { handlePrismaError } from '../../../prisma/prisma-error.util.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseCrudService } from '../../../utl/crud.service.js';
import { isTenantRole } from '../../../utl/tenant-ref.util.js';
import type { PaginationQueryDto } from '../../../utl/table.util.js';
import {
  CreatePersonDto,
  FilterPersonDto,
  UpdatePersonDto,
} from './person.dto.js';

type PersonWithUser = Person & {
  user?: { email: string; role: UserRole; tenant_id: string };
  email?: string;
  role?: UserRole;
  tenant_id?: string;
};

const flattenPerson = (
  row: Person & { user: { email: string; role: UserRole; tenant_id: string } },
): PersonWithUser => {
  const { user, ...person } = row;
  return {
    ...person,
    email: user.email,
    role: user.role,
    tenant_id: user.tenant_id,
  };
};

@Injectable()
export class PerService extends BaseCrudService<PersonWithUser, FilterPersonDto> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
    private readonly auth: AuthenticationContext,
  ) {
    super({
      entityName: 'Person',
      delegate: prisma.person,
      authContext: auth,
      tenantWhere: (user) => ({
        user: {
          tenant_id: user.tenant_id,
          NOT: { role: UserRole.tenant },
        },
      }),
      stringFields: ['first_name', 'last_name', 'phone'],
      idFields: ['user_id'],
      orderFields: [
        'id',
        'user_id',
        'first_name',
        'last_name',
        'phone',
        'is_active',
        'created_at',
        'updated_at',
        'deleted_at',
      ],
    });
  }

  private getScope() {
    const user = this.auth.user;
    if (!user) throw new UnauthorizedException();
    if (isTenantRole(user.role)) return { user, where: {} };
    return {
      user,
      where: {
        user: {
          tenant_id: user.tenant_id,
          NOT: { role: UserRole.tenant },
        },
      },
    };
  }

  async listPerson(query: PaginationQueryDto, filter?: FilterPersonDto) {
    const res = await this.list(query, filter);
    if (res.results.length === 0) return res;
    const userIds = [...new Set(res.results.map((r) => r.user_id))];
    const users = await this.prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, email: true, role: true, tenant_id: true },
    });
    const byId = new Map(users.map((u) => [u.id, u]));
    return {
      ...res,
      results: res.results.map((r) => {
        const u = byId.get(r.user_id);
        return u
          ? { ...r, email: u.email, role: u.role, tenant_id: u.tenant_id }
          : r;
      }),
    };
  }

  async detailPerson(id: string, isActive = true) {
    const person = await this.detail(id, isActive);
    const u = await this.prisma.user.findUnique({
      where: { id: person.user_id },
      select: { email: true, role: true, tenant_id: true },
    });
    return u
      ? { ...person, email: u.email, role: u.role, tenant_id: u.tenant_id }
      : person;
  }

  async createPerson(dto: CreatePersonDto) {
    const { user: caller } = this.getScope();
    const role = dto.role ?? UserRole.member;
    if (role === UserRole.tenant && !isTenantRole(caller.role)) {
      throw new ForbiddenException('Only tenant role can assign the tenant role');
    }

    const tenantId = isTenantRole(caller.role) ? dto.tenant_id : caller.tenant_id;
    if (!tenantId) {
      throw new BadRequestException('tenant_id is required');
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const createdUser = await tx.user.create({
          data: {
            tenant_id: tenantId,
            email: dto.email.trim(),
            password: passwordHash,
            role,
          },
          select: { id: true, email: true, role: true, tenant_id: true },
        });

        const createdPerson = await tx.person.create({
          data: {
            user_id: createdUser.id,
            first_name: dto.first_name.trim(),
            last_name: dto.last_name.trim(),
            phone: dto.phone ?? null,
          },
        });

        return flattenPerson({ ...createdPerson, user: createdUser });
      });
    } catch (error) {
      handlePrismaError(error, 'Person');
    }
  }

  async updatePerson(id: string, dto: UpdatePersonDto) {
    const { user: caller, where } = this.getScope();
    if (dto.role === UserRole.tenant && !isTenantRole(caller.role)) {
      throw new ForbiddenException('Only tenant role can assign the tenant role');
    }

    const existing = await this.prisma.person.findFirst({
      where: { id, ...where },
      select: { id: true, user_id: true },
    });
    if (!existing) {
      throw new NotFoundException(`Person ${id} not found`);
    }

    const userData: Record<string, unknown> = {};
    if (dto.email !== undefined) userData.email = dto.email.trim();
    if (dto.role !== undefined) userData.role = dto.role;
    if (dto.password !== undefined) {
      userData.password = await this.passwordHasher.hash(dto.password);
    }

    const personData: Record<string, unknown> = {};
    if (dto.first_name !== undefined) personData.first_name = dto.first_name.trim();
    if (dto.last_name !== undefined) personData.last_name = dto.last_name.trim();
    if (dto.phone !== undefined) personData.phone = dto.phone;

    try {
      return await this.prisma.$transaction(async (tx) => {
        const updatedUser =
          Object.keys(userData).length > 0
            ? await tx.user.update({
                where: { id: existing.user_id },
                data: userData,
                select: { id: true, email: true, role: true, tenant_id: true },
              })
            : await tx.user.findUniqueOrThrow({
                where: { id: existing.user_id },
                select: { id: true, email: true, role: true, tenant_id: true },
              });

        const updatedPerson = await tx.person.update({
          where: { id },
          data: personData,
        });

        return flattenPerson({ ...updatedPerson, user: updatedUser });
      });
    } catch (error) {
      handlePrismaError(error, 'Person');
    }
  }

  async deletePerson(id: string) {
    const { where } = this.getScope();
    const existing = await this.prisma.person.findFirst({
      where: { id, is_active: true, ...where },
      select: { id: true, user_id: true },
    });
    if (!existing) {
      throw new NotFoundException(`Person ${id} not found`);
    }
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.person.update({
        where: { id },
        data: { is_active: false, deleted_at: now },
      }),
      this.prisma.user.update({
        where: { id: existing.user_id },
        data: { is_active: false, deleted_at: now },
      }),
    ]);
  }

  async restorePerson(id: string) {
    const { where } = this.getScope();
    const existing = await this.prisma.person.findFirst({
      where: { id, is_active: false, ...where },
      select: { id: true, user_id: true },
    });
    if (!existing) {
      throw new NotFoundException(`Person ${id} not found`);
    }
    const [restoredPerson, restoredUser] = await this.prisma.$transaction([
      this.prisma.person.update({
        where: { id },
        data: { is_active: true, deleted_at: null },
      }),
      this.prisma.user.update({
        where: { id: existing.user_id },
        data: { is_active: true, deleted_at: null },
        select: { id: true, email: true, role: true, tenant_id: true },
      }),
    ]);
    return flattenPerson({ ...restoredPerson, user: restoredUser });
  }
}
