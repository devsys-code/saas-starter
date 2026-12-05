import { BadRequestException } from '@nestjs/common';

export type OrderDir = 'asc' | 'desc';

export const buildOrderBy = (
  orderBy: string | undefined,
  orderDir: OrderDir = 'asc',
  allowedFields: readonly string[],
): Record<string, OrderDir> => {
  const field = orderBy ?? 'created_at';
  if (!allowedFields.includes(field)) {
    throw new BadRequestException(
      `Invalid order_by field "${field}". Allowed: ${allowedFields.join(', ')}`,
    );
  }

  return { [field]: orderDir };
};
