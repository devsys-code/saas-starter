import { Component, inject, signal } from '@angular/core';
import { injectMutation, injectQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { I18n } from '../../../../cor/i18n';
import { Button } from '../../../../utl/frm/button/button';
import { Field } from '../../../../utl/frm/field/field';
import { Input } from '../../../../utl/frm/input/input';
import { CrudActionButtons } from '../../../../utl/tbl/crud-action-buttons/crud-action-buttons';
import { Alert } from '../../../../utl/uix/alert/alert';
import { Badge } from '../../../../utl/uix/badge/badge';
import { Card } from '../../../../utl/uix/card/card';
import { Loading } from '../../../../utl/uix/loading/loading';
import { Modal } from '../../../../utl/uix/modal/modal';
import { CURRENCY_QUERY_KEYS, CurService } from '../cur.service';
import type { Currency } from '../cur.type';

@Component({
  selector: 'app-cur-page',
  imports: [Button, Field, Input, CrudActionButtons, Alert, Badge, Card, Loading, Modal],
  template: `
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h1 class="text-sm font-semibold text-foreground">Currencies</h1>
        <div class="flex items-center gap-2">
          <app-button variant="secondary" size="sm" (clicked)="isActive.set(!isActive())">
            {{ isActive() ? i18n.t('common.active') : i18n.t('common.inactive') }}
          </app-button>
          <app-button variant="primary" size="sm" (clicked)="openCreate()">
            {{ i18n.t('common.create') }}
          </app-button>
        </div>
      </div>

      @if (listQ.isLoading()) {
        <app-loading />
      } @else {
        <app-card extraClass="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="border-b border-border bg-secondary/40 text-muted-foreground">
              <tr>
                <th class="px-3 py-2">{{ i18n.t('common.actions') }}</th>
                <th class="px-3 py-2">Code</th>
                <th class="px-3 py-2">Name</th>
                <th class="px-3 py-2">Symbol</th>
                <th class="px-3 py-2">Base</th>
                <th class="px-3 py-2">Subs</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              @for (row of listQ.data()?.results ?? []; track row.id) {
                <tr>
                  <td class="px-3 py-1.5">
                    <app-crud-action-buttons
                      [isActive]="row.is_active ?? true"
                      [detailLabel]="i18n.t('common.detail')"
                      [editLabel]="i18n.t('common.edit')"
                      [deleteLabel]="i18n.t('common.delete')"
                      [restoreLabel]="i18n.t('common.restore')"
                      (detail)="openEdit(row)"
                      (edit)="openEdit(row)"
                      (remove)="row.id && deleteMut.mutate(row.id)"
                      (restore)="row.id && restoreMut.mutate(row.id)"
                    />
                  </td>
                  <td class="px-3 py-1.5 font-mono font-semibold">{{ row.code }}</td>
                  <td class="px-3 py-1.5">{{ row.name }}</td>
                  <td class="px-3 py-1.5">{{ row.symbol }}</td>
                  <td class="px-3 py-1.5">
                    <app-badge [variant]="row.is_base ? 'success' : 'neutral'">{{ row.is_base ? 'Yes' : 'No' }}</app-badge>
                  </td>
                  <td class="px-3 py-1.5">
                    <app-badge [variant]="row.allows_subscription ? 'success' : 'warning'">
                      {{ row.allows_subscription ? 'Yes' : 'No' }}
                    </app-badge>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </app-card>
      }

      <app-modal [open]="modalOpen()" [title]="editing() ? i18n.t('common.edit') : i18n.t('common.create')" (closed)="modalOpen.set(false)">
        <form class="space-y-2.5" (submit)="onSubmit($event)">
          @if (formError(); as err) {
            <app-alert variant="danger">{{ err }}</app-alert>
          }
          <app-field label="Code" htmlFor="cur-code" [required]="true">
            <app-input inputId="cur-code" [(value)]="code" [required]="true" />
          </app-field>
          <app-field label="Name" htmlFor="cur-name" [required]="true">
            <app-input inputId="cur-name" [(value)]="name" [required]="true" />
          </app-field>
          <app-field label="Symbol" htmlFor="cur-symbol" [required]="true">
            <app-input inputId="cur-symbol" [(value)]="symbol" [required]="true" />
          </app-field>
          <app-field label="Decimals" htmlFor="cur-decimals">
            <app-input inputId="cur-decimals" type="number" [(value)]="decimals" />
          </app-field>
          <div class="flex justify-end gap-2 pt-2">
            <app-button type="button" variant="secondary" size="sm" (clicked)="modalOpen.set(false)">
              {{ i18n.t('common.cancel') }}
            </app-button>
            <app-button type="submit" variant="primary" size="sm">
              {{ i18n.t('common.save') }}
            </app-button>
          </div>
        </form>
      </app-modal>
    </div>
  `,
})
export class CurPage {
  protected readonly i18n = inject(I18n);
  private readonly svc = inject(CurService);
  private readonly qc = inject(QueryClient);

  protected readonly isActive = signal(true);
  protected readonly modalOpen = signal(false);
  protected readonly editing = signal<Currency | null>(null);
  protected readonly code = signal('');
  protected readonly name = signal('');
  protected readonly symbol = signal('');
  protected readonly decimals = signal('2');
  protected readonly formError = signal<string | null>(null);

  protected readonly listQ = injectQuery(() => {
    const params = { page: 1, size: 50, is_active: this.isActive() };
    return {
      queryKey: CURRENCY_QUERY_KEYS.list(params),
      queryFn: ({ signal }) => this.svc.listCurrency(params, signal),
    };
  });

  protected readonly createMut = injectMutation(() => ({
    mutationFn: (payload: Partial<Currency>) => this.svc.createCurrency(payload),
    onSuccess: () => void this.qc.invalidateQueries({ queryKey: CURRENCY_QUERY_KEYS.all }),
  }));

  protected readonly updateMut = injectMutation(() => ({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Currency> }) => this.svc.updateCurrency(id, payload),
    onSuccess: () => void this.qc.invalidateQueries({ queryKey: CURRENCY_QUERY_KEYS.all }),
  }));

  protected readonly deleteMut = injectMutation(() => ({
    mutationFn: (id: string) => this.svc.deleteCurrency(id),
    onSuccess: () => void this.qc.invalidateQueries({ queryKey: CURRENCY_QUERY_KEYS.all }),
  }));

  protected readonly restoreMut = injectMutation(() => ({
    mutationFn: (id: string) => this.svc.restoreCurrency(id),
    onSuccess: () => void this.qc.invalidateQueries({ queryKey: CURRENCY_QUERY_KEYS.all }),
  }));

  protected openCreate(): void {
    this.editing.set(null);
    this.code.set('');
    this.name.set('');
    this.symbol.set('');
    this.decimals.set('2');
    this.formError.set(null);
    this.modalOpen.set(true);
  }

  protected openEdit(row: Currency): void {
    this.editing.set(row);
    this.code.set(row.code ?? '');
    this.name.set(row.name ?? '');
    this.symbol.set(row.symbol ?? '');
    this.decimals.set(String(row.decimals ?? 2));
    this.formError.set(null);
    this.modalOpen.set(true);
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.formError.set(null);
    try {
      const payload: Partial<Currency> = {
        code: this.code().trim().toUpperCase(),
        name: this.name().trim(),
        symbol: this.symbol().trim(),
        decimals: Number(this.decimals()) || 2,
      };
      const current = this.editing();
      if (current?.id) {
        await this.updateMut.mutateAsync({ id: current.id, payload });
      } else {
        await this.createMut.mutateAsync(payload);
      }
      this.modalOpen.set(false);
    } catch (err) {
      this.formError.set(err instanceof Error ? err.message : this.i18n.t('error.generic'));
    }
  }
}
