import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import type { ExportPayload } from '../../../../cor/export';
import type { PaginatedResponse } from '../../../../cor/http-types';
import { I18n } from '../../../../cor/i18n';
import { computePagination, selectionFilterSignature } from '../../../../utl/fnc/crud-params';
import { CrudActionButtons } from '../../../../utl/tbl/crud-action-buttons/crud-action-buttons';
import { Table } from '../../../../utl/tbl/table/table';
import { TableFooter } from '../../../../utl/tbl/table-footer/table-footer';
import { TableHeader } from '../../../../utl/tbl/table-header/table-header';
import { TableTbody } from '../../../../utl/tbl/table-tbody/table-tbody';
import { TableThead, type TableColumn } from '../../../../utl/tbl/table-thead/table-thead';
import { ROW_CHECKBOX_CLASS } from '../../../../utl/ui/classes';
import { Badge, type BadgeVariant } from '../../../../utl/uix/badge/badge';
import { Icon } from '../../../../utl/uix/icon/icon';
import { Loading } from '../../../../utl/uix/loading/loading';
import { USER_ROLE, type User, type UserFilter, type UserRole } from '../usr.type';

const IGNORED_FILTER_KEYS = new Set(['page', 'size', 'ordering', 'search', 'is_active']);

const ROLE_VARIANT: Record<UserRole, BadgeVariant> = {
  tenant: 'primary',
  admin: 'warning',
  member: 'success',
  viewer: 'neutral',
};

@Component({
  selector: 'app-usr-list',
  imports: [
    CrudActionButtons,
    Table,
    TableFooter,
    TableHeader,
    TableTbody,
    TableThead,
    Badge,
    Icon,
    Loading,
  ],
  host: {
    class: 'flex min-h-0 flex-1 flex-col',
  },
  templateUrl: './usr-list.html',
})
export class UsrList {
  protected readonly i18n = inject(I18n);
  protected readonly rowCheckboxClass = ROW_CHECKBOX_CLASS;

  readonly data = input<PaginatedResponse<User> | undefined>(undefined);
  readonly isLoading = input(false);
  readonly isExporting = input(false);
  readonly params = input.required<UserFilter>();
  readonly selectionResetTick = input(0);

  readonly paramsChanged = output<Partial<UserFilter>>();
  readonly cleared = output<void>();
  readonly refreshed = output<void>();
  readonly created = output<void>();
  readonly exported = output<{ payload: ExportPayload; selectedIds: string[] }>();
  readonly detail = output<User>();
  readonly edit = output<User>();
  readonly remove = output<User>();
  readonly restore = output<User>();

  protected readonly selectedIds = signal<Set<string>>(new Set());
  private lastFilterSig: string | undefined;
  private lastResetTick = 0;

  constructor() {
    effect(() => {
      const sig = selectionFilterSignature(this.params());
      const tick = this.selectionResetTick();
      if (this.lastFilterSig === undefined) {
        this.lastFilterSig = sig;
        this.lastResetTick = tick;
        return;
      }
      if (sig !== this.lastFilterSig || tick !== this.lastResetTick) {
        this.lastFilterSig = sig;
        this.lastResetTick = tick;
        this.selectedIds.set(new Set());
      }
    });
  }

  protected roleVariant(role?: UserRole): BadgeVariant {
    return ROLE_VARIANT[role ?? 'member'];
  }

  protected readonly columns = computed<TableColumn[]>(() => {
    const cols: TableColumn[] = [
      { key: 'id', label: 'ID', sortable: true },
      {
        key: 'created_at',
        label: this.i18n.t('user.field.createdAt'),
        sortable: true,
        filter: { type: 'date', keyPrefix: 'created_at' },
      },
      {
        key: 'updated_at',
        label: this.i18n.t('user.field.updatedAt'),
        sortable: true,
        filter: { type: 'date', keyPrefix: 'updated_at' },
      },
    ];
    if (!this.isActiveView()) {
      cols.push({
        key: 'deleted_at',
        label: this.i18n.t('user.field.deletedAt'),
        sortable: true,
        filter: { type: 'date', keyPrefix: 'deleted_at' },
      });
    }
    cols.push(
      {
        key: 'email',
        label: this.i18n.t('user.field.email'),
        sortable: true,
        filter: { type: 'text', keyPrefix: 'email' },
      },
      {
        key: 'role',
        label: this.i18n.t('user.field.role'),
        sortable: true,
        filter: {
          type: 'select',
          key: 'role',
          options: [
            { value: USER_ROLE.TENANT, label: this.i18n.t('user.role.tenant') },
            { value: USER_ROLE.ADMIN, label: this.i18n.t('user.role.admin') },
            { value: USER_ROLE.MEMBER, label: this.i18n.t('user.role.member') },
            { value: USER_ROLE.VIEWER, label: this.i18n.t('user.role.viewer') },
          ],
        },
      },
      { key: 'is_active', label: this.i18n.t('user.field.isActive'), sortable: true },
    );
    return cols;
  });

  protected readonly activeFilterCount = computed(
    () =>
      Object.entries(this.params()).filter(
        ([k, v]) => !IGNORED_FILTER_KEYS.has(k) && v !== undefined && v !== '',
      ).length,
  );

  protected readonly rows = computed(() => this.data()?.results ?? []);
  protected readonly count = computed(() => this.data()?.count ?? 0);
  protected readonly pagination = computed(() =>
    computePagination(
      this.count(),
      this.params().page ?? 1,
      this.params().size ?? 10,
      this.data()?.last,
    ),
  );
  protected readonly page = computed(() => this.pagination().page);
  protected readonly size = computed(() => this.pagination().size);
  protected readonly last = computed(() => this.pagination().last);
  protected readonly from = computed(() => this.pagination().from);
  protected readonly to = computed(() => this.pagination().to);
  protected readonly allSelected = computed(
    () => this.rows().length > 0 && this.rows().every((r) => this.selectedIds().has(r.id ?? '')),
  );
  protected readonly isActiveView = computed(() => this.params().is_active !== false);
  protected readonly idFilterActive = computed(() => Boolean(this.params().id));

  protected onToggleAll(checked: boolean): void {
    this.selectedIds.set(checked ? new Set(this.rows().map((r) => r.id ?? '')) : new Set());
  }

  protected onToggleRow(id: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedIds.update((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  protected toggleSort(field: string): void {
    const next = this.params().ordering === field ? `-${field}` : field;
    this.paramsChanged.emit({ ordering: next, page: 1 });
  }

  protected onFilterApply(patch: Record<string, string | undefined>): void {
    this.paramsChanged.emit({ ...patch, page: 1 });
  }

  protected onClearFilters(): void {
    this.selectedIds.set(new Set());
    this.cleared.emit();
  }

  protected onToggleIdFilter(): void {
    if (this.idFilterActive()) {
      this.paramsChanged.emit({ id: undefined, page: 1 });
      return;
    }
    const sel = this.selectedIds();
    if (sel.size > 0) {
      this.paramsChanged.emit({ id: Array.from(sel).join(','), page: 1 });
    }
  }

  protected onExport(payload: ExportPayload): void {
    this.exported.emit({ payload, selectedIds: Array.from(this.selectedIds()) });
  }
}
