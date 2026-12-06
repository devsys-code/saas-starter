import { Injectable } from '@nestjs/common';
import {
  AuthenticationStorage,
  type RefreshTokenRecord,
  type RefreshTokenStore,
} from '@nestjs/authentication';
import { Prisma } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';

type Row = {
  id: string;
  family_id: string;
  user_id: string;
  claims: Prisma.JsonValue | null;
  created_at: Date;
  expires_at: Date;
  family_expires_at: Date;
  used_at: Date | null;
};

const toRecord = (row: Row): RefreshTokenRecord => ({
  id: row.id,
  familyId: row.family_id,
  userId: row.user_id,
  createdAt: row.created_at,
  expiresAt: row.expires_at,
  familyExpiresAt: row.family_expires_at,
  ...(row.used_at ? { usedAt: row.used_at } : {}),
  ...(row.claims ? { claims: row.claims as Record<string, unknown> } : {}),
});

/** RefreshTokenStore en PostgreSQL: sobrevive reinicios y se comparte entre instancias. */
@Injectable()
export class PrismaRefreshTokenStore implements RefreshTokenStore {
  constructor(
    private readonly prisma: PrismaService,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const row = await this.prisma.refreshToken.findUnique({ where: { id } });
    return row ? toRecord(row) : undefined;
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    await this.prisma.refreshToken.create({
      data: {
        id: record.id,
        family_id: record.familyId,
        user_id: record.userId,
        claims: (record.claims as Prisma.InputJsonValue | undefined) ?? Prisma.DbNull,
        created_at: record.createdAt,
        expires_at: record.expiresAt,
        family_expires_at: record.familyExpiresAt,
        used_at: record.usedAt ?? null,
      },
    });
    // Mantiene la tabla acotada: familias vencidas ya no sirven ni para detectar reúso.
    const now = record.createdAt;
    await this.prisma.$transaction([
      this.prisma.refreshToken.deleteMany({ where: { family_expires_at: { lt: now } } }),
      this.prisma.refreshTokenFamilyRevoked.deleteMany({ where: { family_expires_at: { lt: now } } }),
    ]);
  }

  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { id, used_at: null },
      data: { used_at: at },
    });
    return count === 1;
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    const last = await this.prisma.refreshToken.findFirst({
      where: { family_id: familyId },
      select: { family_expires_at: true },
    });
    await this.prisma.refreshTokenFamilyRevoked.createMany({
      data: [{ family_id: familyId, family_expires_at: last?.family_expires_at ?? new Date(Date.now() + 90 * 86_400_000) }],
      skipDuplicates: true,
    });
  }

  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    const found = await this.prisma.refreshTokenFamilyRevoked.count({
      where: { family_id: familyId },
    });
    return found > 0;
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    const families = await this.prisma.refreshToken.findMany({
      where: { user_id: userId },
      distinct: ['family_id'],
      select: { family_id: true, family_expires_at: true },
    });
    if (families.length === 0) return;
    await this.prisma.refreshTokenFamilyRevoked.createMany({
      data: families,
      skipDuplicates: true,
    });
  }
}
