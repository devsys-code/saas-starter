import { useState } from 'react';
import { useI18n } from '../../../cor/i18n-context.ts';
import { Button } from '../../../utl/frm/button.tsx';
import { CrudActionButtons } from '../../../utl/tbl/crud-action-buttons.tsx';
import { CrudPage } from '../../../utl/tbl/crud-page.tsx';
import { Card } from '../../../utl/uix/card.tsx';
import { Loading } from '../../../utl/uix/loading.tsx';
import { StatusBadge } from '../../../utl/uix/status-badge.tsx';
import { subscriptionQueries } from './sub.service.ts';

export default function SubscriptionPage() {
  const { t, formatDate } = useI18n();
  const [isActive, setIsActive] = useState(true);
  const listQ = subscriptionQueries.useList({ page: 1, size: 50, is_active: isActive });
  const deleteMut = subscriptionQueries.useDelete();
  const restoreMut = subscriptionQueries.useRestore();

  return (
    <CrudPage title="Subscriptions">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-sm font-semibold text-foreground">Subscriptions</h1>
        <Button variant="secondary" size="sm" onClick={() => setIsActive((v) => !v)}>
          {isActive ? t('common.active') : t('common.inactive')}
        </Button>
      </div>

      {listQ.isLoading ? (
        <Loading />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
              <tr>
                <th className="px-3 py-2">{t('common.actions')}</th>
                <th className="px-3 py-2">Plan</th>
                <th className="px-3 py-2">Amount</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Start</th>
                <th className="px-3 py-2">End</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(listQ.data?.results ?? []).map((row) => (
                <tr key={row.id}>
                  <td className="px-3 py-1.5">
                    <CrudActionButtons
                      isActive={row.is_active ?? true}
                      detailLabel={t('common.detail')}
                      editLabel={t('common.edit')}
                      deleteLabel={t('common.delete')}
                      restoreLabel={t('common.restore')}
                      onDetail={() => undefined}
                      onEdit={() => undefined}
                      onDelete={() => row.id && void deleteMut.mutateAsync(row.id)}
                      onRestore={() => row.id && void restoreMut.mutateAsync(row.id)}
                    />
                  </td>
                  <td className="px-3 py-1.5 font-semibold">{row.plan_name}</td>
                  <td className="px-3 py-1.5">{row.amount}</td>
                  <td className="px-3 py-1.5">
                    <StatusBadge status={row.status ?? 'green'} label={row.status ?? 'green'} />
                  </td>
                  <td className="px-3 py-1.5">{formatDate(row.start_date)}</td>
                  <td className="px-3 py-1.5">{formatDate(row.end_date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </CrudPage>
  );
}
