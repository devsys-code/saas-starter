import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { CrudApi } from '../../../shr/api/crud-api';
import type { ExchangeRate, ExchangeRateWrite } from './fxr.type';

@Injectable({ providedIn: 'root' })
export class ExchangeRateService extends CrudApi<
  ExchangeRate,
  ExchangeRateWrite,
  Partial<ExchangeRateWrite>
> {
  private readonly fxHttp = inject(HttpClient);

  constructor() {
    super('exchange-rate');
  }

  latest(from: string, to: string, at?: string): Observable<ExchangeRate> {
    const params: Record<string, string> = at ? { from, to, at } : { from, to };
    return this.fxHttp.get<ExchangeRate>(`${this.listUrl()}/latest`, { params });
  }
}
