import { useState, type FormEvent } from 'react';
import { ApiRequestError } from '../../../cor/http.ts';
import { useI18n } from '../../../cor/i18n-context.ts';
import { Button } from '../../../utl/frm/button.tsx';
import { Field } from '../../../utl/frm/field.tsx';
import { Input } from '../../../utl/frm/input.tsx';
import { CrudActionButtons } from '../../../utl/tbl/crud-action-buttons.tsx';
import { CrudPage } from '../../../utl/tbl/crud-page.tsx';
import { Alert } from '../../../utl/uix/alert.tsx';
import { Badge } from '../../../utl/uix/badge.tsx';
import { Card } from '../../../utl/uix/card.tsx';
import { Loading } from '../../../utl/uix/loading.tsx';
import { Modal } from '../../../utl/uix/modal.tsx';
import { currencyQueries } from './cur.service.ts';
import type { Currency } from './cur.type.ts';

export default function CurrencyPage() {
  const { t } = useI18n();
  const [isActive, setIsActive] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Currency | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');
  const [decimals, setDecimals] = useState('2');
  const [formError, setFormError] = useState<string | null>(null);

  const listQ = currencyQueries.useList({ page: 1, size: 50, is_active: isActive });
  const createMut = currencyQueries.useCreate();
  const updateMut = currencyQueries.useUpdate();
  const deleteMut = currencyQueries.useDelete();
  const restoreMut = currencyQueries.useRestore();

  const openCreate = () => {
    setEditing(null);
    setCode('');
    setName('');
    setSymbol('');
    setDecimals('2');
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (row: Currency) => {
    setEditing(row);
    setCode(row.code ?? '');
    setName(row.name ?? '');
    setSymbol(row.symbol ?? '');
    setDecimals(String(row.decimals ?? 2));
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const payload = {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        symbol: symbol.trim(),
        decimals: Number(decimals) || 2,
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
    <CrudPage title="Currencies">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-sm font-semibold text-foreground">Currencies</h1>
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
                <th className="px-3 py-2">Code</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Symbol</th>
                <th className="px-3 py-2">Base</th>
                <th className="px-3 py-2">Subs</th>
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
                  <td className="px-3 py-1.5 font-mono font-semibold">{row.code}</td>
                  <td className="px-3 py-1.5">{row.name}</td>
                  <td className="px-3 py-1.5">{row.symbol}</td>
                  <td className="px-3 py-1.5">
                    <Badge variant={row.is_base ? 'success' : 'neutral'}>{row.is_base ? 'Yes' : 'No'}</Badge>
                  </td>
                  <td className="px-3 py-1.5">
                    <Badge variant={row.allows_subscription ? 'success' : 'warning'}>
                      {row.allows_subscription ? 'Yes' : 'No'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={modalOpen} title={editing ? t('common.edit') : t('common.create')} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-2.5">
          {formError && <Alert variant="danger">{formError}</Alert>}
          <Field label="Code" htmlFor="cur-code" required>
            <Input id="cur-code" value={code} onChange={(e) => setCode(e.target.value)} required />
          </Field>
          <Field label="Name" htmlFor="cur-name" required>
            <Input id="cur-name" value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field label="Symbol" htmlFor="cur-symbol" required>
            <Input id="cur-symbol" value={symbol} onChange={(e) => setSymbol(e.target.value)} required />
          </Field>
          <Field label="Decimals" htmlFor="cur-decimals">
            <Input id="cur-decimals" type="number" value={decimals} onChange={(e) => setDecimals(e.target.value)} />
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
