import { BadRequestException } from '@nestjs/common';

export type OrderDir = 'asc' | 'desc';

/**
 * Orden por defecto (sin `order_by` ni `order_dir`): `created_at` DESC y `id` DESC
 * como desempate para que la paginación sea estable. Si el cliente pide un campo,
 * se respeta su dirección (desc si omite `order_dir`) y se añade el mismo desempate.
 */
export const buildOrderBy = (
  orderBy: string | undefined,
  orderDir: OrderDir | undefined,
  allowedFields: readonly string[],
): Array<Record<string, OrderDir>> => {
  const field = orderBy ?? 'created_at';
  const dir: OrderDir = orderDir ?? 'desc';
  if (!allowedFields.includes(field)) {
    throw new BadRequestException(
      `Invalid order_by field "${field}". Allowed: ${allowedFields.join(', ')}`,
    );
  }

  const primary: Record<string, OrderDir> = { [field]: dir };
  if (field === 'id') return [primary];
  return [primary, { id: 'desc' }];
};
