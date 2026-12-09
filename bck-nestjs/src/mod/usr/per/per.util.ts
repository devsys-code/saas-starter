import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type { AuthenticationContext, PasswordHasher } from '@nestjs/authentication';
import type { Person } from '../../../../generated/prisma/client.js';
import { UserRole } from '../../../../generated/prisma/enums.js';
import { handlePrismaError } from '../../../prisma/prisma-error.util.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { PaginatedResult } from '../../../utl/table.util.js';
import { isTenantRole } from '../../../utl/tenant-ref.util.js';
import type { CreatePersonDto, UpdatePersonDto } from './person.dto.js';

export type PersonWithUser = Person & {
  user?: { email: string; role: UserRole; tenant_id: string };
  email?: string;
  role?: UserRole;
  tenant_id?: string;
};

type UserSummary = { id: string; email: string; role: UserRole; tenant_id: string };

const userSummarySelect = {
  id: true,
  email: true,
  role: true,
  tenant_id: true,
} as const;

export const flattenPerson = (
  row: Person & { user: Omit<UserSummary, 'id'> },
): PersonWithUser => {
  const { user, ...person } = row;
  return {
    ...person,
    email: user.email,
    role: user.role,
    tenant_id: user.tenant_id,
  };
};

export const getPersonScope = (auth: AuthenticationContext) => {
  const user = auth.user;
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
};

export const attachUsersToPage = async (
  prisma: PrismaService,
  page: PaginatedResult<PersonWithUser>,
): Promise<PaginatedResult<PersonWithUser>> => {
  if (page.results.length === 0) return page;
  const userIds = [...new Set(page.results.map((r) => r.user_id))];
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: userSummarySelect,
  });
  const byId = new Map(users.map((u) => [u.id, u]));
  return {
    ...page,
    results: page.results.map((r) => {
      const u = byId.get(r.user_id);
      return u ? { ...r, email: u.email, role: u.role, tenant_id: u.tenant_id } : r;
    }),
  };
};

export const attachUserToDetail = async (
  prisma: PrismaService,
  person: PersonWithUser,
): Promise<PersonWithUser> => {
  const u = await prisma.user.findUnique({
    where: { id: person.user_id },
    select: userSummarySelect,
  });
  return u
    ? { ...person, email: u.email, role: u.role, tenant_id: u.tenant_id }
    : person;
};

export const createPersonWithUser = async (
  prisma: PrismaService,
  hasher: PasswordHasher,
  auth: AuthenticationContext,
  dto: CreatePersonDto,
): Promise<PersonWithUser> => {
  const { user: caller } = getPersonScope(auth);
  const role = dto.role ?? UserRole.member;
  if (role === UserRole.tenant && !isTenantRole(caller.role)) {
    throw new ForbiddenException('Only tenant role can assign the tenant role');
  }

  const tenantId = isTenantRole(caller.role) ? dto.tenant_id : caller.tenant_id;
  if (!tenantId) {
    throw new BadRequestException('tenant_id is required');
  }

  const passwordHash = await hasher.hash(dto.password);

  try {
    return await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          tenant_id: tenantId,
          email: dto.email.trim(),
          password: passwordHash,
          role,
        },
        select: userSummarySelect,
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
    throw error;
  }
};

export const updatePersonWithUser = async (
  prisma: PrismaService,
  hasher: PasswordHasher,
  auth: AuthenticationContext,
  id: string,
  dto: UpdatePersonDto,
): Promise<PersonWithUser> => {
  const { user: caller, where } = getPersonScope(auth);
  if (dto.role === UserRole.tenant && !isTenantRole(caller.role)) {
    throw new ForbiddenException('Only tenant role can assign the tenant role');
  }

  const existing = await prisma.person.findFirst({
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
    userData.password = await hasher.hash(dto.password);
  }

  const personData: Record<string, unknown> = {};
  if (dto.first_name !== undefined) personData.first_name = dto.first_name.trim();
  if (dto.last_name !== undefined) personData.last_name = dto.last_name.trim();
  if (dto.phone !== undefined) personData.phone = dto.phone;

  try {
    return await prisma.$transaction(async (tx) => {
      const updatedUser =
        Object.keys(userData).length > 0
          ? await tx.user.update({
              where: { id: existing.user_id },
              data: userData,
              select: userSummarySelect,
            })
          : await tx.user.findUniqueOrThrow({
              where: { id: existing.user_id },
              select: userSummarySelect,
            });

      const updatedPerson = await tx.person.update({
        where: { id },
        data: personData,
      });

      return flattenPerson({ ...updatedPerson, user: updatedUser });
    });
  } catch (error) {
    handlePrismaError(error, 'Person');
    throw error;
  }
};

export const deletePersonWithUser = async (
  prisma: PrismaService,
  auth: AuthenticationContext,
  id: string,
): Promise<void> => {
  const { where } = getPersonScope(auth);
  const existing = await prisma.person.findFirst({
    where: { id, is_active: true, ...where },
    select: { id: true, user_id: true },
  });
  if (!existing) {
    throw new NotFoundException(`Person ${id} not found`);
  }
  const now = new Date();
  await prisma.$transaction([
    prisma.person.update({
      where: { id },
      data: { is_active: false, deleted_at: now },
    }),
    prisma.user.update({
      where: { id: existing.user_id },
      data: { is_active: false, deleted_at: now },
    }),
  ]);
};

export const restorePersonWithUser = async (
  prisma: PrismaService,
  auth: AuthenticationContext,
  id: string,
): Promise<PersonWithUser> => {
  const { where } = getPersonScope(auth);
  const existing = await prisma.person.findFirst({
    where: { id, is_active: false, ...where },
    select: { id: true, user_id: true },
  });
  if (!existing) {
    throw new NotFoundException(`Person ${id} not found`);
  }
  const [restoredPerson, restoredUser] = await prisma.$transaction([
    prisma.person.update({
      where: { id },
      data: { is_active: true, deleted_at: null },
    }),
    prisma.user.update({
      where: { id: existing.user_id },
      data: { is_active: true, deleted_at: null },
      select: userSummarySelect,
    }),
  ]);
  return flattenPerson({ ...restoredPerson, user: restoredUser });
};
