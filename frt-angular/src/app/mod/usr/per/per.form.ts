import { Component, inject, input, linkedSignal, signal } from '@angular/core';
import { email, form, FormField, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { AuthService } from '../../../cor/ser/auth.service';
import type { UserRole } from '../../../cor/ser/models';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter';
import { TenantService } from '../../tnt/tnt/tnt.service';
import type { Tenant } from '../../tnt/tnt/tnt.type';
import type { Person, PersonWrite } from './per.type';

@Component({
  selector: 'app-person-form',
  imports: [FormField, SelectFilter],
  template: `
    <form class="space-y-2 text-xs" (submit)="onSubmit($event)">
      @if (auth.user()?.role === 'tenant' && !row()) {
        <app-select-filter
          [label]="i18n.t('tnt.entity')"
          [required]="true"
          [value]="tenantId()"
          [fetchList]="fetchTenants"
          [fetchById]="fetchTenantById"
          [getOptionLabel]="tenantLabel"
          [getOptionDescription]="tenantDesc"
          [placeholder]="i18n.t('sub.selectTenant')"
          [searchPlaceholder]="i18n.t('sub.searchTenant')"
          [error]="tenantError()"
          (valueChange)="onTenantChange($event)"
        />
      }
      <div class="grid grid-cols-2 gap-2">
        <label class="block">{{ i18n.t('per.firstName') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="personForm.first_name" />
        </label>
        <label class="block">{{ i18n.t('per.lastName') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="personForm.last_name" />
        </label>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">{{ i18n.t('per.phone') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="personForm.phone" />
        </label>
        <label class="block">{{ i18n.t('auth.role') }}
          <select class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="personForm.role">
            @if (auth.user()?.role === 'tenant') {
              <option value="tenant">tenant</option>
            }
            <option value="admin">admin</option>
            <option value="member">member</option>
            <option value="viewer">viewer</option>
          </select>
        </label>
      </div>
      <label class="block">{{ i18n.t('usr.email') }}
        <input type="email" class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="personForm.email" />
      </label>
      <label class="block">{{ row() ? i18n.t('usr.newPasswordOptional') : i18n.t('auth.passwordLabel') }}
        <input type="password" class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="personForm.password" />
      </label>
      <div class="flex justify-end gap-2">
        <button type="button" class="h-[25px] rounded border border-border px-2" (click)="cancel()()">{{ i18n.t('common.cancel') }}</button>
        <button type="submit" class="h-[25px] rounded bg-primary px-2 text-primary-foreground">{{ i18n.t('common.accept') }}</button>
      </div>
    </form>
  `,
})
export class PersonForm {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);
  private readonly tenantService = inject(TenantService);

  readonly row = input<Person | null>(null);
  readonly save = input.required<(payload: PersonWrite) => void>();
  readonly cancel = input.required<() => void>();

  protected readonly tenantError = signal<string | undefined>(undefined);
  protected readonly tenantId = linkedSignal(() => this.row()?.tenant_id ?? null);

  private readonly model = linkedSignal(() => ({
    first_name: this.row()?.first_name ?? '',
    last_name: this.row()?.last_name ?? '',
    phone: this.row()?.phone ?? '',
    email: this.row()?.email ?? '',
    password: '',
    role: (this.row()?.role ?? 'member') as UserRole,
  }));

  readonly personForm = form(this.model, (path) => {
    required(path.first_name);
    maxLength(path.first_name, 80);
    required(path.last_name);
    maxLength(path.last_name, 80);
    maxLength(path.phone, 30);
    required(path.email);
    email(path.email);
    maxLength(path.email, 150);
    minLength(path.password, 6);
    maxLength(path.password, 128);
  });

  protected readonly fetchTenants = (params: Record<string, string>) =>
    this.tenantService.list(params);
  protected readonly fetchTenantById = (id: string) => this.tenantService.detail(id, true);
  protected readonly tenantLabel = (item: Tenant) => item.name;
  protected readonly tenantDesc = (item: Tenant) => item.slug;

  protected onTenantChange(val: string | null): void {
    this.tenantId.set(val);
    if (val) this.tenantError.set(undefined);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    const isTenantRole = this.auth.user()?.role === 'tenant';
    if (!this.row() && isTenantRole && !this.tenantId()) {
      this.tenantError.set(this.i18n.t('sub.tenantRequired'));
      return;
    }
    this.tenantError.set(undefined);

    void submit(this.personForm, async () => {
      const value = this.model();
      if (!this.row() && !value.password) return;
      const payload: PersonWrite = {
        first_name: value.first_name.trim(),
        last_name: value.last_name.trim(),
        phone: value.phone.trim() ? value.phone.trim() : null,
        email: value.email.trim(),
        role: value.role,
        ...(value.password ? { password: value.password } : {}),
      };
      if (!this.row() && isTenantRole && this.tenantId()) {
        payload.tenant_id = this.tenantId()!;
      }
      this.save()(payload);
    });
  }
}
