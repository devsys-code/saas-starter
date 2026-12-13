import { Component, effect, inject, input, output, signal } from '@angular/core';
import { I18n } from '../../../../cor/i18n';
import { Field } from '../../../../utl/frm/field/field';
import { FormActions } from '../../../../utl/frm/form-actions/form-actions';
import { Input } from '../../../../utl/frm/input/input';
import { Alert } from '../../../../utl/uix/alert/alert';
import type { Tenant } from '../tnt.type';
import { validateTenantFormPayload } from './tnt-form.util';

export { validateTenantFormPayload, type TenantFormValidationResult } from './tnt-form.util';

@Component({
  selector: 'app-tnt-form',
  imports: [Alert, Field, Input, FormActions],
  host: { class: 'block' },
  templateUrl: './tnt-form.html',
})
export class TntForm {
  protected readonly i18n = inject(I18n);

  readonly initial = input<Tenant | null>(null);
  readonly submitting = input(false);
  readonly serverError = input<string | null>(null);
  readonly submitted = output<Partial<Tenant>>();
  readonly cancelled = output<void>();

  protected readonly name = signal('');
  protected readonly slug = signal('');
  protected readonly nameError = signal<string | undefined>(undefined);
  protected readonly slugError = signal<string | undefined>(undefined);

  constructor() {
    effect(() => {
      const next = this.initial();
      this.name.set(next?.name ?? '');
      this.slug.set(next?.slug ?? '');
      this.nameError.set(undefined);
      this.slugError.set(undefined);
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.submitting()) return;
    this.nameError.set(undefined);
    this.slugError.set(undefined);

    const result = validateTenantFormPayload(
      { name: this.name(), slug: this.slug() },
      this.initial(),
    );

    if (!result.ok) {
      if (result.field === 'name') this.nameError.set(this.i18n.t(result.errorKey));
      else this.slugError.set(this.i18n.t(result.errorKey));
      return;
    }

    this.submitted.emit(result.payload);
  }
}
