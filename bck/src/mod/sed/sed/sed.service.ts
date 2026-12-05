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
    const sampleEmails: string[] = [];

    await this.prisma.$transaction(async (tx) => {
      for (let t = 1; t <= TENANT_COUNT; t++) {
        const tenant = await tx.tenant.create({
          data: {
            name: `Tenant ${t}`,
            slug: `tenant-${t}`,
          },
        });

        const subscription = await tx.subscription.create({
          data: {
            tenant_id: tenant.id,
            plan_name: t === 1 ? 'pro' : 'basic',
            status: TrafficStatus.green,
            start_date: now,
          },
        });

        await tx.payment.create({
          data: {
            subscription_id: subscription.id,
            amount: t === 1 ? 49.99 : 19.99,
            currency: 'USD',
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
    }, SEED_TX_OPTIONS);

    return { message: 'Database reset completed' };
  }
}
