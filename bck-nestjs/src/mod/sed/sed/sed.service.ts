import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { TrafficStatus, UserRole } from '../../../../generated/prisma/enums.js';
import { PrismaService } from '../../../prisma/prisma.service.js';

// Seeding ~1,000 rows in one interactive transaction can exceed Prisma's 5s default
// on a remote/serverless database (e.g. cold-start compute), so allow more time.
const SEED_TX_OPTIONS = { maxWait: 15_000, timeout: 120_000 };

const TENANT_COUNT = 3;
const USERS_PER_TENANT = 100;
const TASKS_PER_TENANT = 1000;
const DEFAULT_PASSWORD = 'pass123*';
const STATUSES = [
  TrafficStatus.yellow,
  TrafficStatus.green,
  TrafficStatus.red,
] as const;

@Injectable()
export class SedService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  private assertEnabled(): void {
    if (process.env.ENABLE_SEED !== 'true') throw new NotFoundException();
  }

  async seed() {
    this.assertEnabled();
    const existing = await this.prisma.tenant.count();
    if (existing > 0) {
      throw new ConflictException(
        'Database already has data. Call POST /reset first.',
      );
    }

    const passwordHash = await this.passwordHasher.hash(DEFAULT_PASSWORD);
    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - 2 * 86_400_000);
    const sampleEmails: string[] = [];

    await this.prisma.$transaction(async (tx) => {
      const usd = await tx.currency.create({
        data: {
          code: 'USD',
          name: 'US Dollar',
          symbol: '$',
          decimals: 2,
          is_base: true,
          allows_subscription: true,
        },
      });
      const eur = await tx.currency.create({
        data: {
          code: 'EUR',
          name: 'Euro',
          symbol: '€',
          decimals: 2,
          is_base: false,
          allows_subscription: true,
        },
      });
      const ves = await tx.currency.create({
        data: {
          code: 'VES',
          name: 'Bolívar',
          symbol: 'Bs.',
          decimals: 2,
          is_base: false,
          allows_subscription: false,
        },
      });

      await tx.exchangeRate.createMany({
        data: [
          {
            from_currency_id: usd.id,
            to_currency_id: ves.id,
            rate: 50.0,
            effective_at: twoDaysAgo,
            source: 'BCV',
          },
          {
            from_currency_id: usd.id,
            to_currency_id: ves.id,
            rate: 52.0,
            effective_at: now,
            source: 'BCV',
          },
          {
            from_currency_id: eur.id,
            to_currency_id: usd.id,
            rate: 1.08,
            effective_at: now,
            source: 'Stripe',
          },
          {
            from_currency_id: eur.id,
            to_currency_id: ves.id,
            rate: 56.16,
            effective_at: now,
            source: 'BCV',
          },
        ],
      });

      const tenantProfiles = [
        { country_code: 'US', ref: usd.id, cur: usd.id, payRate: 1 },
        { country_code: 'VE', ref: usd.id, cur: ves.id, payRate: 1 },
        { country_code: 'ES', ref: eur.id, cur: eur.id, payRate: 1.08 },
      ] as const;

      for (let t = 1; t <= TENANT_COUNT; t++) {
        const profile = tenantProfiles[t - 1];
        const tenant = await tx.tenant.create({
          data: {
            name: `Tenant ${t}`,
            slug: `tenant-${t}`,
            country_code: profile.country_code,
            reference_currency_id: profile.ref,
            currency_id: profile.cur,
          },
        });

        const planAmount = t === 1 ? 49.99 : 19.99;
        const subscription = await tx.subscription.create({
          data: {
            tenant_id: tenant.id,
            currency_id: profile.ref,
            plan_name: t === 1 ? 'pro' : 'basic',
            amount: planAmount,
            status: TrafficStatus.green,
            start_date: now,
          },
        });

        await tx.payment.create({
          data: {
            subscription_id: subscription.id,
            currency_id: profile.ref,
            amount: planAmount,
            exchange_rate: profile.payRate,
            base_amount: Number((planAmount * profile.payRate).toFixed(2)),
            status: TrafficStatus.green,
            paid_at: now,
          },
        });

        const usersData = Array.from({ length: USERS_PER_TENANT }, (_, u) => {
          const idx = u + 1;
          const role =
            t === 1 && idx === 1
              ? UserRole.tenant
              : idx === 1
                ? UserRole.admin
                : idx <= 80
                  ? UserRole.member
                  : UserRole.viewer;
          const email = `user${idx}@tenant${t}.com`;
          if (idx <= 2) sampleEmails.push(`${email} (${role})`);

          return {
            tenant_id: tenant.id,
            email,
            password: passwordHash,
            role,
          };
        });

        const createdUsers = await tx.user.createManyAndReturn({
          data: usersData,
          select: { id: true },
        });

        await tx.person.createMany({
          data: createdUsers.map((user, u) => ({
            user_id: user.id,
            first_name: `Nombre${u + 1}`,
            last_name: `Apellido${t}`,
            phone: `+591 7000${String(u + 1).padStart(4, '0')}`,
          })),
        });

        await tx.task.createMany({
          data: Array.from({ length: TASKS_PER_TENANT }, (_, k) => ({
            tenant_id: tenant.id,
            user_id: createdUsers[k % createdUsers.length].id,
            title: `Tarea ${k + 1} - Tenant ${t}`,
            description: `Descripción de prueba para la tarea ${k + 1}`,
            price: Number((((k % 10) + 1) * 10).toFixed(2)),
            status: STATUSES[k % STATUSES.length],
            due_date: new Date(now.getTime() + (k % 30) * 86_400_000),
          })),
        });
      }
    }, SEED_TX_OPTIONS);

    return {
      tenants: TENANT_COUNT,
      subscriptions: TENANT_COUNT,
      payments: TENANT_COUNT,
      users: TENANT_COUNT * USERS_PER_TENANT,
      people: TENANT_COUNT * USERS_PER_TENANT,
      tasks: TENANT_COUNT * TASKS_PER_TENANT,
      credentials: {
        password: DEFAULT_PASSWORD,
        sampleEmails,
      },
    };
  }

  async reset() {
    this.assertEnabled();
    await this.prisma.$transaction(async (tx) => {
      await tx.refreshTokenFamilyRevoked.deleteMany();
      await tx.task.deleteMany();
      await tx.person.deleteMany();
      await tx.user.deleteMany();
      await tx.payment.deleteMany();
      await tx.subscription.deleteMany();
      await tx.tenant.deleteMany();
      await tx.exchangeRate.deleteMany();
      await tx.currency.deleteMany();
    }, SEED_TX_OPTIONS);

    return { message: 'Database reset completed' };
  }
}
