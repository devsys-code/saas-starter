import { BadRequestException, ConflictException } from '@nestjs/common';
import { v7 as uuidv7 } from 'uuid';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { hashPassword, signJwt } from '../../../utl/security.util.js';
import type { CreateTenantDto, UpdateTenantDto } from './tenant.dto.js';

/** Normalizes tenant slug to lowercase on creation. */
export const prepareTenantCreate = (dto: CreateTenantDto): Record<string, unknown> => ({
  name: dto.name.trim(),
  slug: dto.slug.trim().toLowerCase(),
});

/** Normalizes tenant slug to lowercase on update when provided. */
export const prepareTenantUpdate = (dto: UpdateTenantDto): Record<string, unknown> => ({
  ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
  ...(dto.slug !== undefined ? { slug: dto.slug.trim().toLowerCase() } : {}),
});

/** Creates a tenant and its initial admin user + person in a single transaction. */
export const createTenantWithOwner = async (prisma: PrismaService, dto: CreateTenantDto) => {
  const slug = dto.slug.trim().toLowerCase();
  const existing = await prisma.tenant.findFirst({ where: { slug } });
  if (existing) {
    throw new ConflictException('Tenant slug already exists');
  }

  const email = dto.email?.trim().toLowerCase();
  const firstName = dto.first_name?.trim();
  const lastName = dto.last_name?.trim();
  if (!email || !dto.password || !firstName || !lastName) {
    throw new BadRequestException('email, password, first_name, and last_name are required');
  }
  const result = await prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.create({
      data: { id: uuidv7(), name: dto.name.trim(), slug },
    });
    const user = await tx.user.create({
      data: {
        id: uuidv7(),
        tenant_id: tenant.id,
        email,
        password: hashPassword(dto.password),
        role: 'admin',
      },
    });
    const person = await tx.person.create({
      data: {
        id: uuidv7(),
        user_id: user.id,
        first_name: firstName,
        last_name: lastName,
        phone: dto.phone ?? null,
      },
    });
    return { tenant, user, person };
  });

  const access_token = signJwt({
    sub: result.user.id,
    tenant_id: result.tenant.id,
    email: result.user.email,
    role: result.user.role,
  });

  return {
    ...result.tenant,
    access_token,
    token_type: 'Bearer',
    tenant: result.tenant,
    user: {
      id: result.user.id,
      tenant_id: result.user.tenant_id,
      email: result.user.email,
      role: result.user.role,
      is_active: result.user.is_active,
      person: result.person,
    },
  };
};
