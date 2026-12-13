import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';
import { AuthStore } from '../../../../cor/auth';
import { I18n } from '../../../../cor/i18n';
import { Field } from '../../../../utl/frm/field/field';
import { FormActions } from '../../../../utl/frm/form-actions/form-actions';
import { Input } from '../../../../utl/frm/input/input';
import { Select, type SelectOption } from '../../../../utl/frm/select/select';
import { Alert } from '../../../../utl/uix/alert/alert';
import { USER_QUERY_KEYS, UsrService } from '../../usr/usr.service';
import type { Person } from '../per.type';
import { validatePersonFormPayload } from './per-form.util';

export { validatePersonFormPayload, type PersonFormValidationResult } from './per-form.util';

@Component({
  selector: 'app-per-form',
  imports: [Alert, Field, Input, Select, FormActions],
  host: { class: 'block' },
  templateUrl: './per-form.html',
})
export class PerForm {
  protected readonly i18n = inject(I18n);
  private readonly auth = inject(AuthStore);
  private readonly usr = inject(UsrService);

  readonly initial = input<Person | null>(null);
  readonly submitting = input(false);
  readonly serverError = input<string | null>(null);
  readonly submitted = output<Partial<Person>>();
  readonly cancelled = output<void>();

  protected readonly userId = signal('');
  protected readonly firstName = signal('');
  protected readonly lastName = signal('');
  protected readonly phone = signal('');
  protected readonly userError = signal<string | undefined>(undefined);
  protected readonly firstError = signal<string | undefined>(undefined);
  protected readonly lastError = signal<string | undefined>(undefined);
  protected readonly phoneError = signal<string | undefined>(undefined);

  protected readonly canListUsers = computed(() => {
    const role = this.auth.session()?.user.role;
    return !this.initial() && (role === 'tenant' || role === 'admin');
  });

  protected readonly usersQuery = injectQuery(() => {
    const params = { page: 1, size: 0, is_active: true };
    return {
      queryKey: USER_QUERY_KEYS.list(params),
      queryFn: ({ signal }) => this.usr.listUser(params, signal),
      enabled: this.canListUsers(),
    };
  });

  protected readonly userOptions = computed<SelectOption[]>(() => [
    { value: '', label: this.i18n.t('person.selectUserPlaceholder') },
    ...(this.usersQuery.data()?.results ?? []).map((u) => ({
      value: u.id ?? '',
      label: u.email ?? u.id ?? '',
    })),
  ]);

  constructor() {
    effect(() => {
      const next = this.initial();
      this.userId.set(next?.user_id ?? '');
      this.firstName.set(next?.first_name ?? '');
      this.lastName.set(next?.last_name ?? '');
      this.phone.set(next?.phone ?? '');
      this.userError.set(undefined);
      this.firstError.set(undefined);
      this.lastError.set(undefined);
      this.phoneError.set(undefined);
    });
  }

  protected onUserChange(val: string): void {
    this.userId.set(val);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.submitting()) return;
    this.userError.set(undefined);
    this.firstError.set(undefined);
    this.lastError.set(undefined);
    this.phoneError.set(undefined);

    const result = validatePersonFormPayload(
      {
        user_id: this.userId(),
        first_name: this.firstName(),
        last_name: this.lastName(),
        phone: this.phone(),
      },
      this.initial(),
    );

    if (!result.ok) {
      if (result.field === 'user_id') this.userError.set(this.i18n.t(result.errorKey));
      else if (result.field === 'first_name') this.firstError.set(this.i18n.t(result.errorKey));
      else if (result.field === 'last_name') this.lastError.set(this.i18n.t(result.errorKey));
      else this.phoneError.set(this.i18n.t(result.errorKey));
      return;
    }

    this.submitted.emit(result.payload);
  }
}
