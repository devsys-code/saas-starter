import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  injectMutation,
  injectQuery,
  keepPreviousData,
  QueryClient,
} from '@tanstack/angular-query-experimental';
import type { ExportPayload } from '../../../../cor/export';
import { ApiRequestError } from '../../../../cor/http-types';
import { I18n } from '../../../../cor/i18n';
import { Button } from '../../../../utl/frm/button/button';
import { CrudPage } from '../../../../utl/tbl/crud-page/crud-page';
import { Alert } from '../../../../utl/uix/alert/alert';
import { Loading } from '../../../../utl/uix/loading/loading';
import { Modal } from '../../../../utl/uix/modal/modal';
import { TENANT_QUERY_KEYS, TntService } from '../tnt.service';
import type { Tenant, TenantFilter } from '../tnt.type';
import { TntDetail } from '../tnt-detail/tnt-detail';
import { TntForm } from '../tnt-form/tnt-form';
import { TntList } from '../tnt-list/tnt-list';

const INITIAL_PARAMS: TenantFilter = {
  page: 1,
  size: 10,
  ordering: '-created_at',
  search: '',
  is_active: true,
};

const ALLOWED_SIZES = new Set([10, 20, 50, 100, 500, 1000]);
const ALLOWED_ORDERING = new Set([
  'id', '-id',
  'name', '-name',
  'slug', '-slug',
  'is_active', '-is_active',
  'created_at', '-created_at',
  'updated_at', '-updated_at',
  'deleted_at', '-deleted_at',
]);
const TEXT_FILTER_KEYS = [
  'name__contains', 'name__startswith', 'name__endswith', 'name__exact',
  'slug__contains', 'slug__startswith', 'slug__endswith', 'slug__exact',
] as const;
const DATE_FILTER_KEYS = [
  'created_at', 'created_at__gte', 'created_at__lte',
  'updated_at', 'updated_at__gte', 'updated_at__lte',
  'deleted_at', 'deleted_at__gte', 'deleted_at__lte',
] as const;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseTenantFilterFromQuery(query: Record<string, unknown>): TenantFilter {
  const next: TenantFilter = { ...INITIAL_PARAMS };

  const pageNum = Number(query['page']);
  if (Number.isInteger(pageNum) && pageNum >= 1) next.page = pageNum;

  const sizeNum = Number(query['size']);
  if (ALLOWED_SIZES.has(sizeNum)) next.size = sizeNum;

  if (typeof query['ordering'] === 'string' && ALLOWED_ORDERING.has(query['ordering'])) {
    next.ordering = query['ordering'];
  }

  if (typeof query['search'] === 'string') next.search = query['search'];

  if (query['is_active'] === 'false' || query['is_active'] === false) next.is_active = false;
  else if (query['is_active'] === 'true' || query['is_active'] === true) next.is_active = true;

  if (typeof query['id'] === 'string' && query['id'].trim()) next.id = query['id'].trim();

  for (const key of TEXT_FILTER_KEYS) {
    const val = query[key];
    if (typeof val === 'string' && val.trim()) next[key] = val;
  }
  for (const key of DATE_FILTER_KEYS) {
    const val = query[key];
    if (typeof val === 'string' && DATE_ONLY_RE.test(val.trim())) next[key] = val.trim();
  }

  return next;
}

export function serializeTenantFilterToQuery(params: TenantFilter): Record<string, string> {
  const out: Record<string, string> = {};
  if (params.page && params.page !== INITIAL_PARAMS.page) out['page'] = String(params.page);
  if (params.size && params.size !== INITIAL_PARAMS.size) out['size'] = String(params.size);
  if (params.ordering && params.ordering !== INITIAL_PARAMS.ordering) out['ordering'] = params.ordering;
  if (params.search) out['search'] = params.search;
  if (params.is_active === false) out['is_active'] = 'false';
  if (params.id) out['id'] = params.id;
  for (const key of TEXT_FILTER_KEYS) {
    const val = params[key];
    if (typeof val === 'string' && val) out[key] = val;
  }
  for (const key of DATE_FILTER_KEYS) {
    const val = params[key];
    if (typeof val === 'string' && val) out[key] = val;
  }
  return out;
}

@Component({
  selector: 'app-tnt-page',
  host: {
    class: 'flex min-h-0 flex-1 flex-col',
  },
  imports: [Button, CrudPage, Alert, Loading, Modal, TntList, TntForm, TntDetail],
  templateUrl: './tnt-page.html',
})
export class TntPage {
  protected readonly i18n = inject(I18n);
  private readonly tnt = inject(TntService);
  private readonly qc = inject(QueryClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly params = signal<TenantFilter>(
    parseTenantFilterFromQuery(this.route.snapshot.queryParams),
  );
  protected readonly formOpen = signal(false);
  protected readonly editingTenant = signal<Tenant | null>(null);
  protected readonly detailTarget = signal<{ id: string; isActive: boolean } | null>(null);
  protected readonly confirmAction = signal<{ type: 'delete' | 'restore'; tenant: Tenant } | null>(null);
  protected readonly selectionResetTick = signal(0);
  protected readonly bannerError = signal<string | null>(null);
  protected readonly formError = signal<string | null>(null);
  protected readonly isExporting = signal(false);

  protected readonly listQuery = injectQuery(() => ({
    queryKey: TENANT_QUERY_KEYS.list(this.params()),
    queryFn: ({ signal }) => this.tnt.listTenant(this.params(), signal),
    placeholderData: keepPreviousData,
  }));

  protected readonly detailQuery = injectQuery(() => {
    const target = this.detailTarget();
    return {
      queryKey: TENANT_QUERY_KEYS.detail(target?.id ?? '', target?.isActive ?? true),
      queryFn: () => this.tnt.detailTenant(target!.id, target!.isActive),
      enabled: Boolean(target),
    };
  });

  protected readonly createMutation = injectMutation(() => ({
    mutationFn: (payload: Partial<Tenant>) => this.tnt.createTenant(payload),
    onSuccess: () => this.qc.invalidateQueries({ queryKey: TENANT_QUERY_KEYS.all }),
  }));

  protected readonly updateMutation = injectMutation(() => ({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Tenant> }) =>
      this.tnt.updateTenant(id, payload),
    onSuccess: () => this.qc.invalidateQueries({ queryKey: TENANT_QUERY_KEYS.all }),
  }));

  protected readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: string) => this.tnt.deleteTenant(id),
    onSuccess: () => this.qc.invalidateQueries({ queryKey: TENANT_QUERY_KEYS.all }),
  }));

  protected readonly restoreMutation = injectMutation(() => ({
    mutationFn: (id: string) => this.tnt.restoreTenant(id),
    onSuccess: () => this.qc.invalidateQueries({ queryKey: TENANT_QUERY_KEYS.all }),
  }));

  protected readonly pageError = computed(
    () =>
      this.bannerError() ??
      (this.listQuery.error() ? this.extractError(this.listQuery.error()) : null),
  );

  protected extractError(err: unknown): string {
    return err instanceof ApiRequestError || err instanceof Error
      ? err.message
      : this.i18n.t('error.generic');
  }

  private syncUrl(next: TenantFilter): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: serializeTenantFilterToQuery(next),
      replaceUrl: true,
    });
  }

  protected onParamsChange(patch: Partial<TenantFilter>): void {
    this.params.update((prev) => {
      const next = { ...prev, ...patch };
      this.syncUrl(next);
      return next;
    });
  }

  protected onClearFilters(): void {
    this.params.update((prev) => {
      const next: TenantFilter = {
        ...INITIAL_PARAMS,
        page: 1,
        size: prev.size,
        ordering: prev.ordering,
      };
      this.syncUrl(next);
      return next;
    });
  }

  protected openCreate(): void {
    this.editingTenant.set(null);
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected openEdit(tenant: Tenant): void {
    this.editingTenant.set(tenant);
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected openDetail(tenant: Tenant): void {
    if (!tenant.id) return;
    this.detailTarget.set({ id: tenant.id, isActive: tenant.is_active ?? true });
  }

  protected editFromDetail(tenant: Tenant): void {
    this.detailTarget.set(null);
    this.openEdit(tenant);
  }

  protected closeForm(): void {
    this.formOpen.set(false);
    this.editingTenant.set(null);
  }

  private saving = false;

  protected async onSubmitForm(payload: Partial<Tenant>): Promise<void> {
    if (this.saving) return;
    this.saving = true;
    this.formError.set(null);
    try {
      const current = this.editingTenant();
      if (current?.id) {
        await this.updateMutation.mutateAsync({ id: current.id, payload });
      } else {
        await this.createMutation.mutateAsync(payload);
      }
      this.closeForm();
    } catch (err) {
      this.formError.set(this.extractError(err));
    } finally {
      this.saving = false;
    }
  }

  protected onDelete(tenant: Tenant): void {
    if (!tenant.id) return;
    this.confirmAction.set({ type: 'delete', tenant });
  }

  protected onRestore(tenant: Tenant): void {
    if (!tenant.id) return;
    this.confirmAction.set({ type: 'restore', tenant });
  }

  protected closeConfirm(): void {
    this.confirmAction.set(null);
  }

  protected async executeConfirm(): Promise<void> {
    const action = this.confirmAction();
    if (!action?.tenant.id) return;
    this.confirmAction.set(null);
    this.bannerError.set(null);
    try {
      if (action.type === 'delete') {
        await this.deleteMutation.mutateAsync(action.tenant.id);
      } else {
        await this.restoreMutation.mutateAsync(action.tenant.id);
      }
      this.selectionResetTick.update((n) => n + 1);
      if (this.detailTarget()?.id === action.tenant.id) {
        this.detailTarget.set(null);
      }
    } catch (err) {
      this.bannerError.set(this.extractError(err));
    }
  }

  protected async onExport(event: { payload: ExportPayload; selectedIds: string[] }): Promise<void> {
    this.bannerError.set(null);
    this.isExporting.set(true);
    try {
      const exportParams: TenantFilter =
        event.selectedIds.length > 0
          ? { ...this.params(), id: event.selectedIds.join(',') }
          : this.params();
      await this.tnt.exportTenants(
        exportParams,
        event.payload,
        this.i18n.t('tenant.exportEmpty'),
        (max, total) => this.i18n.t('table.exportLimitExceeded', { max, total }),
      );
    } catch (err) {
      this.bannerError.set(this.extractError(err));
    } finally {
      this.isExporting.set(false);
    }
  }
}
