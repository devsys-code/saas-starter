import { Injectable } from '@angular/core';
import { CrudApi } from '../../../shr/api/crud-api';
import type { Currency, CurrencyWrite } from './cur.type';

@Injectable({ providedIn: 'root' })
export class CurrencyService extends CrudApi<Currency, CurrencyWrite, Partial<CurrencyWrite>> {
  constructor() {
    super('currency');
  }
}
