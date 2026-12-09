import { http } from '../../../cor/ser/http.ts';
import { createCrudService } from '../../../shr/utl/crud.service.ts';
import { currencyService } from '../../fin/cur/cur.service.ts';
import { exchangeRateService } from '../../fin/fxr/fxr.service.ts';
import { tenantService } from '../../tnt/tnt/tnt.service.ts';
import type { Tenant } from '../../tnt/tnt/tnt.type.ts';
import type {
  CreateTaskDto,
  Task,
  TaskPricingMap,
  TaskTenantPricing,
  UpdateTaskDto,
} from './tsk.type.ts';

export const formatTaskPrice = (
  price: string | number,
  info?: TaskTenantPricing,
): { primary: string; converted: string | null } => {
  const num = Number(price || 0);
  if (!info) {
    return { primary: String(price), converted: null };
  }
  const primary = `${info.refSymbol} ${num.toFixed(info.refDecimals)}`;
  const converted =
    info.rate !== undefined && info.localSymbol
      ? `${info.localSymbol} ${(num * info.rate).toFixed(info.localDecimals ?? 2)}`
      : null;
  return { primary, converted };
};

const base = createCrudService<Task, CreateTaskDto, UpdateTaskDto>('/task');

export const taskService = {
  list: (params: Record<string, unknown>, signal?: AbortSignal) => base.list(params, signal),

  detail: (id: string, isActive = true, signal?: AbortSignal) =>
    base.detail(id, isActive, signal),

  create: (payload: CreateTaskDto) => base.create(payload),

  update: (id: string, payload: UpdateTaskDto) => base.update(id, payload),

  remove: (id: string) => base.remove(id),

  restore: (id: string) => base.restore(id),

  loadPricingMap: async (
    isTenantRole: boolean,
    signal?: AbortSignal,
  ): Promise<TaskPricingMap> => {
    const [curRes, tenants] = await Promise.all([
      currencyService.list({ size: 0 }, signal),
      isTenantRole
        ? tenantService.list({ size: 0 }, signal).then((r) => r.results)
        : http.get<Tenant>('/auth/tenant', { signal }).then((r) => (r.data ? [r.data] : [])),
    ]);

    const curById = new Map(curRes.results.map((c) => [c.id, c]));
    const rateCache = new Map<string, number>();
    const map: TaskPricingMap = {};

    for (const tenant of tenants) {
      const ref = curById.get(tenant.reference_currency_id);
      const local = curById.get(tenant.currency_id);
      if (!ref) continue;

      const entry: TaskTenantPricing = {
        refSymbol: ref.symbol,
        refCode: ref.code,
        refDecimals: ref.decimals,
      };

      if (local && local.id !== ref.id) {
        const pairKey = `${ref.id}->${local.id}`;
        let rate = rateCache.get(pairKey);
        if (rate === undefined) {
          try {
            const fx = await exchangeRateService.latest(ref.id, local.id, undefined, signal);
            rate = Number(fx.rate);
            rateCache.set(pairKey, rate);
          } catch {
            rate = undefined;
          }
        }
        if (rate !== undefined) {
          entry.localSymbol = local.symbol;
          entry.localCode = local.code;
          entry.localDecimals = local.decimals;
          entry.rate = rate;
        }
      }
      map[tenant.id] = entry;
    }

    return map;
  },
};
