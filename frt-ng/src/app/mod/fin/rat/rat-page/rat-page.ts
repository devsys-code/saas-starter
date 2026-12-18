import { Component, inject, signal } from '@angular/core';
import { injectMutation, injectQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { I18n } from '../../../../cor/i18n';
import { Button } from '../../../../utl/frm/button/button';
import { CrudActionButtons } from '../../../../utl/tbl/crud-action-buttons/crud-action-buttons';
import { Card } from '../../../../utl/uix/card/card';
import { Loading } from '../../../../utl/uix/loading/loading';
import { EXCHANGE_RATE_QUERY_KEYS, RatService } from '../rat.service';

@Component({
  selector: 'app-rat-page',
  imports: [Button, CrudActionButtons, Card, Loading],
  template: `
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h1 class="text-sm font-semibold text-foreground">Exchange Rates</h1>
        <app-button variant="secondary" size="sm" (clicked)="isActive.set(!isActive())">
          {{ isActive() ? i18n.t('common.active') : i18n.t('common.inactive') }}
        </app-button>
      </div>

      @if (listQ.isLoading()) {
        <app-loading />
      } @else {
        <app-card extraClass="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="border-b border-border bg-secondary/40 text-muted-foreground">
              <tr>
                <th class="px-3 py-2">{{ i18n.t('common.actions') }}</th>
                <th class="px-3 py-2">From</th>
                <th class="px-3 py-2">To</th>
                <th class="px-3 py-2">Rate</th>
                <th class="px-3 py-2">Source</th>
                <th class="px-3 py-2">Effective</th>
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
                      (remove)="row.id && deleteMut.mutate(row.id)"
                      (restore)="row.id && restoreMut.mutate(row.id)"
                    />
                  </td>
                  <td class="px-3 py-1.5 font-mono text-2xs">{{ row.from_currency_id }}</td>
                  <td class="px-3 py-1.5 font-mono text-2xs">{{ row.to_currency_id }}</td>
                  <td class="px-3 py-1.5 font-semibold">{{ row.rate }}</td>
                  <td class="px-3 py-1.5">{{ row.source ?? '—' }}</td>
                  <td class="px-3 py-1.5">{{ i18n.formatDate(row.effective_at) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </app-card>
      }
    </div>
  `,
})
export class RatPage {
  protected readonly i18n = inject(I18n);
  private readonly svc = inject(RatService);
  private readonly qc = inject(QueryClient);

  protected readonly isActive = signal(true);

  protected readonly listQ = injectQuery(() => {
    const params = { page: 1, size: 50, is_active: this.isActive() };
    return {
      queryKey: EXCHANGE_RATE_QUERY_KEYS.list(params),
      queryFn: ({ signal }) => this.svc.listExchangeRate(params, signal),
    };
  });

  protected readonly deleteMut = injectMutation(() => ({
    mutationFn: (id: string) => this.svc.deleteExchangeRate(id),
    onSuccess: () => void this.qc.invalidateQueries({ queryKey: EXCHANGE_RATE_QUERY_KEYS.all }),
  }));

  protected readonly restoreMut = injectMutation(() => ({
    mutationFn: (id: string) => this.svc.restoreExchangeRate(id),
    onSuccess: () => void this.qc.invalidateQueries({ queryKey: EXCHANGE_RATE_QUERY_KEYS.all }),
  }));
}
