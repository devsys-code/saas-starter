import { createCrudService } from '../../../shr/utl/crud.service.ts';
import type {
  CreateSubscriptionDto,
  Subscription,
  UpdateSubscriptionDto,
} from './sub.type.ts';

const base = createCrudService<
  Subscription,
  CreateSubscriptionDto,
  UpdateSubscriptionDto
>('/subscription');

export const subscriptionService = {
  list: (params: Record<string, unknown>, signal?: AbortSignal) => base.list(params, signal),

  detail: (id: string, isActive = true, signal?: AbortSignal) =>
    base.detail(id, isActive, signal),

  create: (payload: CreateSubscriptionDto) => base.create(payload),

  update: (id: string, payload: UpdateSubscriptionDto) => base.update(id, payload),

  remove: (id: string) => base.remove(id),

  restore: (id: string) => base.restore(id),
};
