import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { form, FormField, maxLength, min, required, submit } from '@angular/forms/signals';
import { map } from 'rxjs';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { AuthService } from '../../../cor/ser/auth.service';
import type { TrafficStatus } from '../../../cor/ser/models';
import { FormActions } from '../../../shr/cmp/frm/form-actions';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter';
import { fromDateInputValue, toDateInputValue } from '../../../shr/utl/format.utl';
import { TenantService } from '../../tnt/tnt/tnt.service';
import type { Tenant } from '../../tnt/tnt/tnt.type';
import { PersonService } from '../../usr/per/per.service';
import type { Person } from '../../usr/per/per.type';
import { UserService } from '../../usr/usr/usr.service';
import { formatTaskPrice } from './tsk.service';
import type { Task, TaskPricingMap, TaskWrite } from './tsk.type';

@Component({
  selector: 'app-task-form',
  imports: [FormField, SelectFilter, FormActions],
  template: `
    <form class="space-y-2" (submit)="onSubmit($event)">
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

      <div class="space-y-1">
        <label for="tsk-title" class="block text-[11px] font-medium text-muted-foreground">
          {{ i18n.t('tsk.titleCol') }} <span class="text-danger">*</span>
        </label>
        <input
          id="tsk-title"
          type="text"
          [formField]="taskForm.title"
          placeholder="Configurar base de datos"
          class="h-[25px] w-full rounded border border-input bg-surface px-2 text-xs text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div class="space-y-1">
        <label for="tsk-desc" class="block text-[11px] font-medium text-muted-foreground">
          {{ i18n.t('tsk.description') }}
        </label>
        <textarea
          id="tsk-desc"
          rows="2"
          [formField]="taskForm.description"
          [placeholder]="i18n.t('tsk.descriptionPlaceholder')"
          class="w-full rounded border border-input bg-surface px-2 py-1 text-xs text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        ></textarea>
      </div>

      <app-select-filter
        [label]="i18n.t('tsk.assignedUser')"
        [clearable]="true"
        [value]="userId()"
        [fetchList]="fetchUsers"
        [fetchById]="fetchUserById"
        [getOptionLabel]="userLabel"
        [getOptionDescription]="userDesc"
        [placeholder]="i18n.t('tsk.unassigned')"
        [searchPlaceholder]="i18n.t('tsk.searchUser')"
        (valueChange)="onUserChange($event)"
      />

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div class="space-y-1">
          <label for="tsk-price" class="block text-[11px] font-medium text-muted-foreground">
            {{ i18n.t('tsk.price') }}@if (pricingInfo(); as info) { ({{ info.refCode }})}
          </label>
          <input
            id="tsk-price"
            type="number"
            step="0.01"
            [formField]="taskForm.price"
            class="h-[25px] w-full rounded border border-input bg-surface px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div class="space-y-1">
          <label for="tsk-status" class="block text-[11px] font-medium text-muted-foreground">
            {{ i18n.t('common.status') }}
          </label>
          <select
            id="tsk-status"
            [formField]="taskForm.status"
            class="h-[25px] w-full rounded border border-input bg-surface px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="yellow">{{ i18n.t('tsk.statusYellow') }}</option>
            <option value="green">{{ i18n.t('tsk.statusGreen') }}</option>
            <option value="red">{{ i18n.t('tsk.statusRed') }}</option>
          </select>
        </div>

        <div class="space-y-1">
          <label for="tsk-due" class="block text-[11px] font-medium text-muted-foreground">
            {{ i18n.t('tsk.dueDate') }}
          </label>
          <input
            id="tsk-due"
            type="date"
            [formField]="taskForm.due_date"
            class="h-[25px] w-full rounded border border-input bg-surface px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      @if (localEquivalent(); as eq) {
        <p class="text-[11px] text-muted-foreground">
          {{ i18n.t('tsk.localEquivalent') }}: <span class="font-mono font-semibold">{{ eq }}</span>
        </p>
      }

      <app-form-actions [isSubmitting]="isSubmitting()" (cancelled)="cancel()()" />
    </form>
  `,
})
export class TaskForm {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);
  private readonly tenantService = inject(TenantService);
  private readonly personService = inject(PersonService);
  private readonly userService = inject(UserService);

  readonly row = input<Task | null>(null);
  readonly pricingMap = input<TaskPricingMap>({});
  readonly save = input.required<(payload: TaskWrite) => void>();
  readonly cancel = input.required<() => void>();
  readonly isSubmitting = input(false);

  protected readonly tenantError = signal<string | undefined>(undefined);
  protected readonly tenantId = linkedSignal(() => this.row()?.tenant_id ?? null);
  protected readonly userId = linkedSignal(() => this.row()?.user_id ?? null);

  private readonly model = linkedSignal(() => {
    const row = this.row();
    return {
      title: row?.title ?? '',
      description: row?.description ?? '',
      price: Number(row?.price ?? 0),
      status: (row?.status ?? 'yellow') as TrafficStatus,
      due_date: toDateInputValue(row?.due_date),
    };
  });

  readonly taskForm = form(this.model, (path) => {
    required(path.title);
    maxLength(path.title, 150);
    maxLength(path.description, 2000);
    min(path.price, 0);
  });

  protected readonly pricingInfo = computed(() => {
    const tId = this.row()?.tenant_id ?? this.tenantId() ?? this.auth.user()?.tenant_id;
    return tId ? this.pricingMap()[tId] : undefined;
  });

  protected readonly localEquivalent = computed(() => {
    return formatTaskPrice(this.model().price, this.pricingInfo()).converted;
  });

  protected readonly fetchTenants = (params: Record<string, string>) =>
    this.tenantService.list(params);
  protected readonly fetchTenantById = (id: string) => this.tenantService.detail(id, true);
  protected readonly tenantLabel = (item: Tenant) => item.name;
  protected readonly tenantDesc = (item: Tenant) => item.slug;

  protected readonly fetchUsers = (params: Record<string, string>) => {
    const tId = this.row()?.tenant_id ?? this.tenantId();
    return this.personService.list(params).pipe(
      map((res) => ({
        ...res,
        results: (tId ? res.results.filter((p) => p.tenant_id === tId) : res.results).map((p) => ({
          ...p,
          id: p.user_id,
        })),
      })),
    );
  };
  protected readonly fetchUserById = (id: string) =>
    this.userService.detail(id, true).pipe(
      map((u): Person => ({
        id: u.id,
        user_id: u.id,
        tenant_id: u.tenant_id,
        email: u.email,
        role: u.role,
        first_name: u.email,
        last_name: '',
        phone: null,
        is_active: u.is_active,
        created_at: u.created_at,
        updated_at: u.updated_at,
        deleted_at: u.deleted_at,
      })),
    );
  protected readonly userLabel = (item: Person) =>
    item.last_name ? `${item.first_name} ${item.last_name}` : item.first_name;
  protected readonly userDesc = (item: Person) => item.email ?? item.role ?? '';

  protected onTenantChange(val: string | null): void {
    this.tenantId.set(val);
    this.userId.set(null);
    if (val) this.tenantError.set(undefined);
  }

  protected onUserChange(val: string | null): void {
    this.userId.set(val);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    const isTenantRole = this.auth.user()?.role === 'tenant';
    if (!this.row() && isTenantRole && !this.tenantId()) {
      this.tenantError.set(this.i18n.t('sub.tenantRequired'));
      return;
    }
    this.tenantError.set(undefined);

    void submit(this.taskForm, async () => {
      const value = this.model();
      const trimmedDesc = value.description.trim();
      const payload: TaskWrite = {
        user_id: this.userId(),
        title: value.title.trim(),
        description: trimmedDesc ? trimmedDesc : null,
        price: Number(value.price || 0),
        status: value.status,
        due_date: fromDateInputValue(value.due_date),
      };
      if (!this.row() && isTenantRole && this.tenantId()) {
        payload.tenant_id = this.tenantId()!;
      }
      this.save()(payload);
    });
  }
}
