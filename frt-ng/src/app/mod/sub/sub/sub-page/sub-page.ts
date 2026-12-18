import { Component, inject, signal } from '@angular/core';
import { injectMutation, injectQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { I18n } from '../../../../cor/i18n';
import { Button } from '../../../../utl/frm/button/button';
import { CrudActionButtons } from '../../../../utl/tbl/crud-action-buttons/crud-action-buttons';
import { Card } from '../../../../utl/uix/card/card';
import { Loading } from '../../../../utl/uix/loading/loading';
import { StatusBadge } from '../../../../utl/uix/status-badge/status-badge';
import { SUBSCRIPTION_QUERY_KEYS, SubService } from '../sub.service';

@Component({
  selector: 'app-sub-page',
  imports: [Button, CrudActionButtons, Card, Loading, StatusBadge],
  template: `
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h1 class="text-sm font-semibold text-foreground">Subscriptions</h1>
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
                <th class="px-3 py-2">Plan</th>
                <th class="px-3 py-2">Amount</th>
                <th class="px-3 py-2">Status</th>
                <th class="px-3 py-2">Start</th>
                <th class="px-3 py-2">End</th>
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
                  <td class="px-3 py-1.5 font-semibold">{{ row.plan_name }}</td>
                  <td class="px-3 py-1.5">{{ row.amount }}</td>
                  <td class="px-3 py-1.5">
                    <app-status-badge [status]="row.status ?? 'green'" [label]="row.status ?? 'green'" />
                  </td>
                  <td class="px-3 py-1.5">{{ i18n.formatDate(row.start_date) }}</td>
                  <td class="px-3 py-1.5">{{ i18n.formatDate(row.end_date) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </app-card>
      }
    </div>
  `,
})
export class SubPage {
  protected readonly i18n = inject(I18n);
  private readonly svc = inject(SubService);
  private readonly qc = inject(QueryClient);

  protected readonly isActive = signal(true);

  protected readonly listQ = injectQuery(() => {
    const params = { page: 1, size: 50, is_active: this.isActive() };
    return {
      queryKey: SUBSCRIPTION_QUERY_KEYS.list(params),
      queryFn: ({ signal }) => this.svc.listSubscription(params, signal),
    };
  });

  protected readonly deleteMut = injectMutation(() => ({
    mutationFn: (id: string) => this.svc.deleteSubscription(id),
    onSuccess: () => void this.qc.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEYS.all }),
  }));

  protected readonly restoreMut = injectMutation(() => ({
    mutationFn: (id: string) => this.svc.restoreSubscription(id),
    onSuccess: () => void this.qc.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEYS.all }),
  }));
}
