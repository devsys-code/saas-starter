import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, input, signal, TemplateRef } from '@angular/core';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { I18nService } from '../../cor/i18n/i18n.service';
import { normalizeApiError } from '../../cor/ser/errors';
import type { ColumnDef, CrudTable } from '../tbl/crud-table';
import type { CrudApi } from '../api/crud-api';

@Component({
  selector: 'app-crud-module-page',
  imports: [NgTemplateOutlet, CdkTrapFocus],
  template: `
    <section class="flex h-full min-h-0 flex-col gap-2">
      <header class="flex flex-wrap items-center justify-between gap-2">
        <h1 class="text-sm font-semibold text-foreground">{{ title() }}</h1>
        <div class="flex items-center gap-2">
          <label class="text-xs text-muted">
            <span class="sr-only">{{ i18n.t('table.searchAria') }}</span>
            <input
              class="h-[25px] rounded-md border border-input bg-surface px-2 text-xs"
              [value]="table().search()"
              (input)="onSearch($event)"
              [placeholder]="i18n.t('common.search')"
              [attr.aria-label]="i18n.t('table.searchAria')"
            />
          </label>
          <button type="button" class="h-[25px] rounded-md border border-border px-2 text-xs" (click)="table().setActive(!table().isActive())">
            {{ table().isActive() ? i18n.t('table.showActive') : i18n.t('table.showDeleted') }}
          </button>
          @if (canWrite()) {
            <button type="button" class="h-[25px] rounded-md bg-primary px-2 text-xs text-primary-foreground" (click)="openCreate()">
              {{ i18n.t('table.newRecord', { entity: entityName() }) }}
            </button>
          }
        </div>
      </header>

      @if (table().error(); as error) {
        <p role="alert" class="rounded-md border border-danger px-2 py-1 text-xs text-danger">{{ error.message }}</p>
      }
      @if (actionError(); as error) {
        <p role="alert" class="rounded-md border border-danger px-2 py-1 text-xs text-danger">{{ error }}</p>
      }

      <div class="min-h-0 flex-1 overflow-auto rounded-md border border-border bg-surface">
        <table class="w-full border-collapse text-left text-xs">
          <thead class="sticky top-0 bg-secondary">
            <tr class="h-[26px] border-b border-border">
              @for (column of columns(); track column.key) {
                <th class="px-2 font-medium text-muted-foreground">
                  @if (column.sortable) {
                    <button type="button" class="inline-flex h-[25px] items-center gap-1" (click)="table().toggleSort(column.key)">
                      {{ column.header }}
                      @if (table().orderBy() === column.key) {
                        <span aria-hidden="true">{{ table().orderDir() === 'desc' ? '↓' : '↑' }}</span>
                      }
                    </button>
                  } @else {
                    {{ column.header }}
                  }
                </th>
              }
              <th class="px-2">{{ i18n.t('common.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            @if (table().list.isLoading()) {
              <tr><td class="px-2 py-3 text-muted" [attr.colspan]="columns().length + 1">{{ i18n.t('table.loadingRows') }}</td></tr>
            } @else if (table().rows().length === 0) {
              <tr><td class="px-2 py-3 text-muted" [attr.colspan]="columns().length + 1">{{ i18n.t('table.empty') }}</td></tr>
            } @else {
              @for (row of table().rows(); track row.id) {
                <tr class="h-[26px] border-b border-border">
                  @for (column of columns(); track column.key) {
                    <td class="px-2">{{ column.cell(row) }}</td>
                  }
                  <td class="px-2">
                    <button type="button" class="mr-1 inline-flex h-[25px] items-center text-primary" (click)="openDetail(row)" [attr.aria-label]="i18n.t('common.detail')">
                      {{ i18n.t('common.detail') }}
                    </button>
                    @if (canWrite() && table().isActive()) {
                      <button type="button" class="mr-1 inline-flex h-[25px] items-center" (click)="openEdit(row)" [attr.aria-label]="i18n.t('common.edit') + ' ' + row.id">
                        {{ i18n.t('common.edit') }}
                      </button>
                    }
                    @if (canDelete() && table().isActive()) {
                      <button type="button" class="inline-flex h-[25px] items-center text-danger" (click)="remove(row)" [attr.aria-label]="i18n.t('common.delete') + ' ' + row.id">
                        {{ i18n.t('common.delete') }}
                      </button>
                    }
                    @if (canDelete() && !table().isActive()) {
                      <button type="button" class="inline-flex h-[25px] items-center" (click)="restore(row)" [attr.aria-label]="i18n.t('common.restore') + ' ' + row.id">
                        {{ i18n.t('common.restore') }}
                      </button>
                    }
                  </td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>

      <footer class="flex items-center justify-end gap-2 text-xs text-muted">
        <span>{{ table().count() }}</span>
        <button type="button" class="h-[25px] rounded border border-border px-2" (click)="table().setPage(1)" [disabled]="table().page() <= 1">{{ i18n.t('table.firstPage') }}</button>
        <button type="button" class="h-[25px] rounded border border-border px-2" (click)="table().setPage(table().page() - 1)" [disabled]="table().page() <= 1">{{ i18n.t('table.prevPage') }}</button>
        <span>{{ table().page() }} / {{ table().lastPage() || 1 }}</span>
        <button type="button" class="h-[25px] rounded border border-border px-2" (click)="table().setPage(table().page() + 1)" [disabled]="table().page() >= (table().lastPage() || 1)">{{ i18n.t('table.nextPage') }}</button>
      </footer>
    </section>

    @if (mode() !== 'closed') {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" cdkTrapFocus>
        <div class="w-full max-w-lg rounded-lg border border-border bg-card p-4 text-card-foreground shadow-lg" role="dialog" aria-modal="true" [attr.aria-label]="entityName()">
          <h2 class="mb-3 text-sm font-semibold">{{ entityName() }}</h2>
          @if (mode() === 'detail') {
            <ng-container [ngTemplateOutlet]="detailTemplate()" [ngTemplateOutletContext]="{ $implicit: current() }" />
            <button type="button" class="mt-3 h-[25px] rounded border border-border px-2 text-xs" (click)="close()">{{ i18n.t('common.close') }}</button>
          } @else {
            <ng-container [ngTemplateOutlet]="formTemplate()" [ngTemplateOutletContext]="{ $implicit: current(), save: save }" />
          }
        </div>
      </div>
    }
  `,
})
export class CrudModulePage<T extends { id: string }, TCreate, TUpdate> {
  readonly i18n = inject(I18nService);
  readonly title = input.required<string>();
  readonly entityName = input.required<string>();
  readonly columns = input.required<ColumnDef<T>[]>();
  readonly table = input.required<CrudTable<T>>();
  readonly service = input.required<CrudApi<T, TCreate, TUpdate>>();
  readonly canWrite = input(false);
  readonly canDelete = input(false);
  readonly formTemplate = input.required<TemplateRef<{ $implicit: T | null; save: (payload: TCreate | TUpdate) => void }>>();
  readonly detailTemplate = input.required<TemplateRef<{ $implicit: T | null }>>();

  readonly mode = signal<'closed' | 'create' | 'edit' | 'detail'>('closed');
  readonly current = signal<T | null>(null);
  readonly actionError = signal<string | null>(null);
  readonly save = (payload: TCreate | TUpdate): void => {
    this.persist(payload);
  };

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.table().setSearch(value);
  }

  openCreate(): void {
    this.current.set(null);
    this.actionError.set(null);
    this.mode.set('create');
  }

  openEdit(row: T): void {
    this.current.set(row);
    this.actionError.set(null);
    this.mode.set('edit');
  }

  openDetail(row: T): void {
    this.current.set(row);
    this.mode.set('detail');
  }

  close(): void {
    this.mode.set('closed');
  }

  remove(row: T): void {
    this.service().remove(row.id).subscribe({
      next: () => this.table().refresh(),
      error: (error: unknown) => this.actionError.set(normalizeApiError(error).message),
    });
  }

  restore(row: T): void {
    this.service().restore(row.id).subscribe({
      next: () => this.table().refresh(),
      error: (error: unknown) => this.actionError.set(normalizeApiError(error).message),
    });
  }

  private persist(payload: TCreate | TUpdate): void {
    const current = this.current();
    const request = current
      ? this.service().update(current.id, payload as TUpdate)
      : this.service().create(payload as TCreate);
    request.subscribe({
      next: () => {
        this.close();
        this.table().refresh();
      },
      error: (error: unknown) => this.actionError.set(normalizeApiError(error).message),
    });
  }
}
