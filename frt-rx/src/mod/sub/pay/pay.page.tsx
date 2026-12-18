import { useState } from 'react';
import { useI18n } from '../../../cor/i18n-context.ts';
import { Button } from '../../../utl/frm/button.tsx';
import { CrudActionButtons } from '../../../utl/tbl/crud-action-buttons.tsx';
import { CrudPage } from '../../../utl/tbl/crud-page.tsx';
import { Card } from '../../../utl/uix/card.tsx';
import { Loading } from '../../../utl/uix/loading.tsx';
import { StatusBadge } from '../../../utl/uix/status-badge.tsx';
import { paymentQueries } from './pay.service.ts';

export default function PaymentPage() {
  const { t, formatDate } = useI18n();
  const [isActive, setIsActive] = useState(true);
  const listQ = paymentQueries.useList({ page: 1, size: 50, is_active: isActive });
  const deleteMut = paymentQueries.useDelete();
  const restoreMut = paymentQueries.useRestore();

  return (
    <CrudPage title="Payments">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-sm font-semibold text-foreground">Payments</h1>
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
                <th className="px-3 py-2">Amount</th>
                <th className="px-3 py-2">Rate</th>
                <th className="px-3 py-2">Base Amount</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Paid At</th>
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
                  <td className="px-3 py-1.5 font-semibold">{row.amount}</td>
                  <td className="px-3 py-1.5">{row.exchange_rate}</td>
                  <td className="px-3 py-1.5">{row.base_amount}</td>
                  <td className="px-3 py-1.5">
                    <StatusBadge status={row.status ?? 'green'} label={row.status ?? 'green'} />
                  </td>
                  <td className="px-3 py-1.5">{formatDate(row.paid_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </CrudPage>
  );
}
