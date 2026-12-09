import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CrudApi } from '../../../shr/api/crud-api';
import { CurrencyService } from '../../fin/cur/cur.service';
import { ExchangeRateService } from '../../fin/fxr/fxr.service';
import { TenantService } from '../../tnt/tnt/tnt.service';
import type { Tenant } from '../../tnt/tnt/tnt.type';
import type { Task, TaskPricingMap, TaskTenantPricing, TaskWrite } from './tsk.type';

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

@Injectable({ providedIn: 'root' })
export class TaskService extends CrudApi<Task, TaskWrite, Partial<TaskWrite>> {
  private readonly tskHttp = inject(HttpClient);
  private readonly currencyService = inject(CurrencyService);
  private readonly fxService = inject(ExchangeRateService);
  private readonly tenantService = inject(TenantService);

  constructor() {
    super('task');
  }

  async loadPricingMap(isTenantRole: boolean): Promise<TaskPricingMap> {
    const [curRes, tenants] = await Promise.all([
      firstValueFrom(this.currencyService.list({ size: '0' })),
      isTenantRole
        ? firstValueFrom(this.tenantService.list({ size: '0' })).then((r) => r.results)
        : firstValueFrom(this.tskHttp.get<Tenant>(`${environment.apiUrl}/auth/tenant`)).then(
            (t) => (t ? [t] : []),
          ),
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
            const fx = await firstValueFrom(this.fxService.latest(ref.id, local.id));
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
  }
}
