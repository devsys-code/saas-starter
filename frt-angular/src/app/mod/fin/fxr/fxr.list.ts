import type { I18nService } from '../../../cor/i18n/i18n.service';
import type { ColumnDef } from '../../../shr/tbl/crud-table';
import type { ExchangeRate } from './fxr.type';

export const exchangeRateColumns = (i18n: I18nService): ColumnDef<ExchangeRate>[] => [
  { key: 'from_currency_id', header: i18n.t('fxr.fromCurrency'), sortable: true, cell: (row) => row.from_currency_id.slice(0, 8) },
  { key: 'to_currency_id', header: i18n.t('fxr.toCurrency'), sortable: true, cell: (row) => row.to_currency_id.slice(0, 8) },
  { key: 'rate', header: i18n.t('fxr.rate'), sortable: true, cell: (row) => String(row.rate) },
  { key: 'effective_at', header: i18n.t('fxr.effectiveAt'), sortable: true, cell: (row) => row.effective_at.slice(0, 10) },
  { key: 'source', header: i18n.t('fxr.source'), sortable: true, cell: (row) => row.source ?? '—' },
];
