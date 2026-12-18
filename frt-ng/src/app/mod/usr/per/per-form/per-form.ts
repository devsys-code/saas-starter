import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { AuthStore } from '../../../../cor/auth';
import { I18n } from '../../../../cor/i18n';
import { Field } from '../../../../utl/frm/field/field';
import { FormActions } from '../../../../utl/frm/form-actions/form-actions';
import { Input } from '../../../../utl/frm/input/input';
import { Select, type SelectOption } from '../../../../utl/frm/select/select';
import { Alert } from '../../../../utl/uix/alert/alert';
import { USER_ROLE, type UserRole } from '../../usr/usr.type';
import type { Person, PersonFormPayload } from '../per.type';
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

  readonly initial = input<Person | null>(null);
  readonly submitting = input(false);
  readonly serverError = input<string | null>(null);
  readonly submitted = output<PersonFormPayload>();
  readonly cancelled = output<void>();

  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly role = signal<UserRole>(USER_ROLE.MEMBER);
  protected readonly firstName = signal('');
  protected readonly lastName = signal('');
  protected readonly phone = signal('');
  protected readonly emailError = signal<string | undefined>(undefined);
  protected readonly passwordError = signal<string | undefined>(undefined);
  protected readonly firstError = signal<string | undefined>(undefined);
  protected readonly lastError = signal<string | undefined>(undefined);
  protected readonly phoneError = signal<string | undefined>(undefined);

  protected readonly canEditUserFields = computed(() => {
    const currentRole = this.auth.session()?.user.role;
    return !this.initial() || currentRole === 'tenant' || currentRole === 'admin';
  });

  protected readonly roleOptions = computed<SelectOption[]>(() => [
    { value: USER_ROLE.ADMIN, label: 'admin' },
    { value: USER_ROLE.MEMBER, label: 'member' },
    { value: USER_ROLE.VIEWER, label: 'viewer' },
    ...(this.auth.session()?.user.role === 'tenant' ? [{ value: USER_ROLE.TENANT, label: 'tenant' }] : []),
  ]);

  constructor() {
    effect(() => {
      const next = this.initial();
      this.email.set(next?.user_email ?? '');
      this.password.set('');
      this.role.set(next?.user_role ?? USER_ROLE.MEMBER);
      this.firstName.set(next?.first_name ?? '');
      this.lastName.set(next?.last_name ?? '');
      this.phone.set(next?.phone ?? '');
      this.emailError.set(undefined);
      this.passwordError.set(undefined);
      this.firstError.set(undefined);
      this.lastError.set(undefined);
      this.phoneError.set(undefined);
    });
  }

  protected onRoleChange(val: string): void {
    this.role.set(val as UserRole);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.submitting()) return;
    this.emailError.set(undefined);
    this.passwordError.set(undefined);
    this.firstError.set(undefined);
    this.lastError.set(undefined);
    this.phoneError.set(undefined);

    const result = validatePersonFormPayload(
      {
        email: this.email(),
        password: this.password(),
        role: this.role(),
        first_name: this.firstName(),
        last_name: this.lastName(),
        phone: this.phone(),
      },
      this.initial(),
      this.canEditUserFields(),
    );

    if (!result.ok) {
      if (result.field === 'email') this.emailError.set(this.i18n.t(result.errorKey));
      else if (result.field === 'password') this.passwordError.set(this.i18n.t(result.errorKey));
      else if (result.field === 'first_name') this.firstError.set(this.i18n.t(result.errorKey));
      else if (result.field === 'last_name') this.lastError.set(this.i18n.t(result.errorKey));
      else this.phoneError.set(this.i18n.t(result.errorKey));
      return;
    }

    this.submitted.emit(result.payload);
  }
}
