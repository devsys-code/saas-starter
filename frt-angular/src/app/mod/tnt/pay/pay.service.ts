import { Injectable } from '@angular/core';
import { CrudApi } from '../../../shr/api/crud-api';
import type { Payment, PaymentWrite } from './pay.type';

@Injectable({ providedIn: 'root' })
export class PaymentService extends CrudApi<Payment, PaymentWrite, Partial<PaymentWrite>> {
  constructor() {
    super('payment');
  }
}
