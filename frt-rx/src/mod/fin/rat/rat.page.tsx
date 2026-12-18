import { useState, type FormEvent } from 'react';
import { ApiRequestError } from '../../../cor/http.ts';
import { useI18n } from '../../../cor/i18n-context.ts';
import { Button } from '../../../utl/frm/button.tsx';
import { Field } from '../../../utl/frm/field.tsx';
import { Input } from '../../../utl/frm/input.tsx';
import { CrudActionButtons } from '../../../utl/tbl/crud-action-buttons.tsx';
import { CrudPage } from '../../../utl/tbl/crud-page.tsx';
import { Alert } from '../../../utl/uix/alert.tsx';
import { Card } from '../../../utl/uix/card.tsx';
import { Loading } from '../../../utl/uix/loading.tsx';
import { Modal } from '../../../utl/uix/modal.tsx';
import { exchangeRateQueries } from './rat.service.ts';
import type { ExchangeRate } from './rat.type.ts';

export default function ExchangeRatePage() {
  const { t, formatDate } = useI18n();
  const [isActive, setIsActive] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ExchangeRate | null>(null);
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [rate, setRate] = useState('');
  const [source, setSource] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const listQ = exchangeRateQueries.useList({ page: 1, size: 50, is_active: isActive });
  const createMut = exchangeRateQueries.useCreate();
  const updateMut = exchangeRateQueries.useUpdate();
  const deleteMut = exchangeRateQueries.useDelete();
  const restoreMut = exchangeRateQueries.useRestore();

  const openCreate = () => {
    setEditing(null);
    setFromId('');
    setToId('');
    setRate('');
    setSource('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (row: ExchangeRate) => {
    setEditing(row);
    setFromId(row.from_currency_id ?? '');
    setToId(row.to_currency_id ?? '');
    setRate(String(row.rate ?? ''));
    setSource(row.source ?? '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const payload = {
        from_currency_id: fromId.trim(),
        to_currency_id: toId.trim(),
        rate: Number(rate),
        effective_at: new Date().toISOString(),
        source: source.trim() || null,
      };
      if (editing?.id) {
        await updateMut.mutateAsync({ id: editing.id, payload });
      } else {
        await createMut.mutateAsync(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof ApiRequestError || err instanceof Error ? err.message : t('error.generic'));
    }
  };

  return (
    <CrudPage title="Exchange Rates">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-sm font-semibold text-foreground">Exchange Rates</h1>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setIsActive((v) => !v)}>
            {isActive ? t('common.active') : t('common.inactive')}
          </Button>
          <Button variant="primary" size="sm" onClick={openCreate}>
            {t('common.create')}
          </Button>
        </div>
      </div>

      {listQ.isLoading ? (
        <Loading />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
              <tr>
                <th className="px-3 py-2">{t('common.actions')}</th>
                <th className="px-3 py-2">From</th>
                <th className="px-3 py-2">To</th>
                <th className="px-3 py-2">Rate</th>
                <th className="px-3 py-2">Source</th>
                <th className="px-3 py-2">Effective</th>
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
                      onDetail={() => openEdit(row)}
                      onEdit={() => openEdit(row)}
                      onDelete={() => row.id && void deleteMut.mutateAsync(row.id)}
                      onRestore={() => row.id && void restoreMut.mutateAsync(row.id)}
                    />
                  </td>
                  <td className="px-3 py-1.5 font-mono text-2xs">{row.from_currency_id}</td>
                  <td className="px-3 py-1.5 font-mono text-2xs">{row.to_currency_id}</td>
                  <td className="px-3 py-1.5 font-semibold">{row.rate}</td>
                  <td className="px-3 py-1.5">{row.source ?? '—'}</td>
                  <td className="px-3 py-1.5">{formatDate(row.effective_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={modalOpen} title={editing ? t('common.edit') : t('common.create')} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-2.5">
          {formError && <Alert variant="danger">{formError}</Alert>}
          <Field label="From Currency ID" htmlFor="rat-from" required>
            <Input id="rat-from" value={fromId} onChange={(e) => setFromId(e.target.value)} required />
          </Field>
          <Field label="To Currency ID" htmlFor="rat-to" required>
            <Input id="rat-to" value={toId} onChange={(e) => setToId(e.target.value)} required />
          </Field>
          <Field label="Rate" htmlFor="rat-rate" required>
            <Input id="rat-rate" type="number" step="any" value={rate} onChange={(e) => setRate(e.target.value)} required />
          </Field>
          <Field label="Source" htmlFor="rat-source">
            <Input id="rat-source" value={source} onChange={(e) => setSource(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {t('common.save')}
            </Button>
          </div>
        </form>
      </Modal>
    </CrudPage>
  );
}
