import { http, type PaginatedResult } from '../../../cor/ser/http.ts';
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

export const taskService = {
  list: async (
    params: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<PaginatedResult<Task>> => {
    const { data } = await http.get<PaginatedResult<Task>>('/task', { params, signal });
    return data;
  },

  detail: async (id: string, isActive = true, signal?: AbortSignal): Promise<Task> => {
    const { data } = await http.get<Task>(`/task/detail/${id}`, {
      params: { is_active: isActive },
      signal,
    });
    return data;
  },

  create: async (payload: CreateTaskDto): Promise<Task> => {
    const { data } = await http.post<Task>('/task/create', payload);
    return data;
  },

  update: async (id: string, payload: UpdateTaskDto): Promise<Task> => {
    const { data } = await http.patch<Task>(`/task/update/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/task/delete/${id}`);
  },

  restore: async (id: string): Promise<Task> => {
    const { data } = await http.patch<Task>(`/task/restore/${id}`);
    return data;
  },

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
