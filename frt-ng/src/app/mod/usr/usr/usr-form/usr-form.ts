import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { I18n } from '../../../../cor/i18n';
import { Field } from '../../../../utl/frm/field/field';
import { FormActions } from '../../../../utl/frm/form-actions/form-actions';
import { Input } from '../../../../utl/frm/input/input';
import { Select, type SelectOption } from '../../../../utl/frm/select/select';
import { Alert } from '../../../../utl/uix/alert/alert';
import { USER_ROLE, type User, type UserRole } from '../usr.type';
import { validateUserFormPayload } from './usr-form.util';

export { validateUserFormPayload, type UserFormValidationResult } from './usr-form.util';

@Component({
  selector: 'app-usr-form',
  imports: [Alert, Field, Input, Select, FormActions],
  host: { class: 'block' },
  templateUrl: './usr-form.html',
})
export class UsrForm {
  protected readonly i18n = inject(I18n);

  readonly initial = input<User | null>(null);
  readonly submitting = input(false);
  readonly serverError = input<string | null>(null);
  readonly submitted = output<Partial<User>>();
  readonly cancelled = output<void>();

  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly role = signal<UserRole>(USER_ROLE.MEMBER);
  protected readonly emailError = signal<string | undefined>(undefined);
  protected readonly passwordError = signal<string | undefined>(undefined);

  protected readonly roleOptions = computed<SelectOption[]>(() => [
    { value: USER_ROLE.TENANT, label: this.i18n.t('user.role.tenant') },
    { value: USER_ROLE.ADMIN, label: this.i18n.t('user.role.admin') },
    { value: USER_ROLE.MEMBER, label: this.i18n.t('user.role.member') },
    { value: USER_ROLE.VIEWER, label: this.i18n.t('user.role.viewer') },
  ]);

  constructor() {
    effect(() => {
      const next = this.initial();
      this.email.set(next?.email ?? '');
      this.password.set('');
      this.role.set(next?.role ?? USER_ROLE.MEMBER);
      this.emailError.set(undefined);
      this.passwordError.set(undefined);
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

    const result = validateUserFormPayload(
      { email: this.email(), password: this.password(), role: this.role() },
      this.initial(),
    );

    if (!result.ok) {
      if (result.field === 'email') this.emailError.set(this.i18n.t(result.errorKey));
      else this.passwordError.set(this.i18n.t(result.errorKey));
      return;
    }

    this.submitted.emit(result.payload);
  }
}
