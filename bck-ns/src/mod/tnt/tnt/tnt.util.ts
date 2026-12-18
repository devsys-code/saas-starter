import { BadRequestException, ConflictException } from '@nestjs/common';
import { v7 as uuidv7 } from 'uuid';
import { buildActiveFilter } from '../../../prisma/prisma-error.util.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { createPersonRecord } from '../../usr/per/per.util.js';
import { createUserRecord, normalizeEmail } from '../../usr/usr/usr.util.js';
import type { CreateTenantDto, UpdateTenantDto } from './tenant.dto.js';

const DEFAULT_COUNTRY_CURRENCIES: Record<string, { ref: string; local: string }> = {
  ES: { ref: 'EUR', local: 'EUR' },
  VE: { ref: 'USD', local: 'VES' },
  US: { ref: 'USD', local: 'USD' },
};

const DEFAULT_CURRENCY_META: Record<string, { name: string; symbol: string; is_base: boolean; allows_subscription: boolean }> = {
  USD: { name: 'Dólar estadounidense', symbol: '$', is_base: true, allows_subscription: true },
  EUR: { name: 'Euro', symbol: '€', is_base: false, allows_subscription: true },
  VES: { name: 'Bolívar venezolano', symbol: 'Bs.', is_base: false, allows_subscription: false },
};

const getOrCreateDefaultCurrency = async (prisma: PrismaService, code: string): Promise<string> => {
  const existing = await prisma.currency.findFirst({
    where: { code, ...buildActiveFilter(true) },
  });
  if (existing) return existing.id;
  const meta = DEFAULT_CURRENCY_META[code] ?? { name: code, symbol: code, is_base: false, allows_subscription: true };
  const created = await prisma.currency.create({
    data: { id: uuidv7(), code, decimals: 2, ...meta },
  });
  return created.id;
};

const resolveTenantCurrencies = async (
  prisma: PrismaService,
  countryCode: string,
  refId?: string,
  localId?: string,
): Promise<{ reference_currency_id: string; currency_id: string }> => {
  const defaults = DEFAULT_COUNTRY_CURRENCIES[countryCode] ?? DEFAULT_COUNTRY_CURRENCIES.US;
  let resolvedRefId = refId;
  let resolvedLocalId = localId;

  if (!resolvedRefId) {
    resolvedRefId = await getOrCreateDefaultCurrency(prisma, defaults.ref);
  } else {
    const refCur = await prisma.currency.findFirst({
      where: { id: resolvedRefId, ...buildActiveFilter(true) },
    });
    if (!refCur) throw new BadRequestException('reference_currency_id: not found or inactive');
  }

  if (!resolvedLocalId) {
    resolvedLocalId = await getOrCreateDefaultCurrency(prisma, defaults.local);
  } else {
    const localCur = await prisma.currency.findFirst({
      where: { id: resolvedLocalId, ...buildActiveFilter(true) },
    });
    if (!localCur) throw new BadRequestException('currency_id: not found or inactive');
  }

  return { reference_currency_id: resolvedRefId, currency_id: resolvedLocalId };
};

/** Normalizes tenant slug and country_code on creation. */
export const prepareTenantCreate = (dto: CreateTenantDto): Record<string, unknown> => ({
  name: dto.name.trim(),
  slug: dto.slug.trim().toLowerCase(),
  country_code: (dto.country_code?.trim() || 'US').toUpperCase(),
  ...(dto.reference_currency_id ? { reference_currency_id: dto.reference_currency_id } : {}),
  ...(dto.currency_id ? { currency_id: dto.currency_id } : {}),
});

/** Normalizes tenant slug and country_code on update when provided. */
export const prepareTenantUpdate = (dto: UpdateTenantDto): Record<string, unknown> => ({
  ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
  ...(dto.slug !== undefined ? { slug: dto.slug.trim().toLowerCase() } : {}),
  ...(dto.country_code !== undefined ? { country_code: dto.country_code.trim().toUpperCase() } : {}),
  ...(dto.reference_currency_id !== undefined ? { reference_currency_id: dto.reference_currency_id } : {}),
  ...(dto.currency_id !== undefined ? { currency_id: dto.currency_id } : {}),
});

/** Creates a tenant and its initial admin user + person in a single transaction. */
export const createTenantWithOwner = async (prisma: PrismaService, dto: CreateTenantDto) => {
  const slug = dto.slug.trim().toLowerCase();
  const countryCode = (dto.country_code?.trim() || 'US').toUpperCase();
  const existing = await prisma.tenant.findFirst({ where: { slug } });
  if (existing) {
    throw new ConflictException('Tenant slug already exists');
  }

  const email = dto.email ? normalizeEmail(dto.email) : '';
  const firstName = dto.first_name?.trim();
  const lastName = dto.last_name?.trim();
  if (!email || !dto.password || !firstName || !lastName) {
    throw new BadRequestException('email, password, first_name, and last_name are required');
  }
  const currencies = await resolveTenantCurrencies(
    prisma,
    countryCode,
    dto.reference_currency_id,
    dto.currency_id,
  );
  const result = await prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.create({
      data: {
        id: uuidv7(),
        name: dto.name.trim(),
        slug,
        country_code: countryCode,
        ...currencies,
      },
    });
    const user = await createUserRecord(tx, {
      tenant_id: tenant.id,
      email,
      password: dto.password,
      role: 'admin',
    });
    const person = await createPersonRecord(tx, {
      user_id: user.id,
      first_name: firstName,
      last_name: lastName,
      phone: dto.phone,
    });
    return { tenant, user, person };
  });

  return {
    ...result.tenant,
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
