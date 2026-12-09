import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';

/** Builds the Prisma soft-delete filter (`is_active` + `deleted_at`). */
export const buildActiveFilter = (isActive = true) =>
  isActive
    ? { is_active: true, deleted_at: null }
    : { is_active: false, deleted_at: { not: null } };

/** Maps known Prisma request errors (`P2002`, `P2003`, `P2025`) to Nest HTTP exceptions. */
export const handlePrismaError = (error: unknown, entity: string): never => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new ConflictException(`${entity} already exists`);
    }
    if (error.code === 'P2003') {
      throw new BadRequestException(`Invalid relation reference for ${entity}`);
    }
    if (error.code === 'P2025') {
      throw new NotFoundException(`${entity} not found`);
    }
  }
  throw error;
};
