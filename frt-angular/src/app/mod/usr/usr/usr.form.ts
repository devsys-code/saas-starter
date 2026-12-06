import { Component, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, maxLength, required, submit } from '@angular/forms/signals';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { UserRole } from '../../../cor/ser/models';
import type { UserRecord, UserWrite } from './usr.type';

@Component({
  selector: 'app-user-form',
  imports: [FormField],
  template: `
    <form class="space-y-2 text-xs" (submit)="onSubmit($event)">
      <label class="block">{{ i18n.t('usr.email') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" type="email" [formField]="userForm.email" />
      </label>
      <label class="block">{{ row() ? i18n.t('usr.newPasswordOptional') : i18n.t('auth.passwordLabel') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" type="password" [formField]="userForm.password" />
      </label>
      <label class="block">{{ i18n.t('auth.role') }}
        <select class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="userForm.role">
          <option value="admin">admin</option>
          <option value="member">member</option>
          <option value="viewer">viewer</option>
        </select>
      </label>
      <div class="flex justify-end gap-2">
        <button type="button" class="h-[25px] rounded border border-border px-2" (click)="cancel()()">{{ i18n.t('common.cancel') }}</button>
        <button type="submit" class="h-[25px] rounded bg-primary px-2 text-primary-foreground">{{ i18n.t('common.accept') }}</button>
      </div>
    </form>
  `,
})
export class UserForm {
  readonly i18n = inject(I18nService);
  readonly row = input<UserRecord | null>(null);
  readonly save = input.required<(payload: UserWrite) => void>();
  readonly cancel = input.required<() => void>();
  private readonly model = linkedSignal(() => ({
    email: this.row()?.email ?? '',
    password: '',
    role: (this.row()?.role ?? 'member') as UserRole,
  }));
  readonly userForm = form(this.model, (path) => {
    required(path.email);
    maxLength(path.email, 150);
    maxLength(path.password, 128);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.userForm).then((ok) => {
      if (!ok) return;
      const value = this.model();
      const payload: UserWrite = { email: value.email.trim(), role: value.role === 'tenant' ? 'member' : value.role };
      if (value.password.trim()) payload.password = value.password;
      this.save()(payload);
    });
  }
}
