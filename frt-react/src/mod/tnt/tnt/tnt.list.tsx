import type { TranslationKey } from '../../../cor/i18n/translations.ts';
import type { ColumnDef } from '../../../shr/cmp/tbl/table.tsx';
import { ActiveStatusBadge } from '../../../shr/cmp/uix/status-badge.tsx';
import { formatIsoDate, shortUuid } from '../../../shr/utl/format.utl.ts';
import type { Tenant } from './tnt.type.ts';

type TranslateFn = (key: TranslationKey, vars?: Record<string, string | number>) => string;

export const getTenantColumns = (t: TranslateFn): ColumnDef<Tenant>[] => [
  {
    key: 'name',
    header: t('tnt.name'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'name', placeholder: t('common.search') },
    render: (row) => <span className="font-medium">{row.name}</span>,
    csvAccessor: (row) => row.name,
  },
  {
    key: 'slug',
    header: t('tnt.slug'),
    sortable: true,
    filter: { type: 'exact', key: 'slug', placeholder: t('filter.exactPlaceholder') },
    render: (row) => <span className="font-mono text-[11px] text-muted-foreground">{row.slug}</span>,
    csvAccessor: (row) => row.slug,
  },
  {
    key: 'country_code',
    header: t('tnt.countryCode'),
    sortable: true,
    filter: { type: 'exact', key: 'country_code', placeholder: 'US' },
    render: (row) => <span className="font-mono">{row.country_code}</span>,
    csvAccessor: (row) => row.country_code,
  },
  {
    key: 'reference_currency_id',
    header: t('tnt.referenceCurrency'),
    render: (row) => (
      <span className="font-mono text-[11px] text-muted-foreground" title={row.reference_currency_id}>
        {shortUuid(row.reference_currency_id)}
      </span>
    ),
    csvAccessor: (row) => row.reference_currency_id,
  },
  {
    key: 'currency_id',
    header: t('tnt.currency'),
    render: (row) => (
      <span className="font-mono text-[11px] text-muted-foreground" title={row.currency_id}>
        {shortUuid(row.currency_id)}
      </span>
    ),
    csvAccessor: (row) => row.currency_id,
  },
  {
    key: 'is_active',
    header: t('common.status'),
    sortable: true,
    render: (row) => <ActiveStatusBadge isActive={row.is_active} />,
    csvAccessor: (row) => (row.is_active ? t('common.active') : t('common.deleted')),
  },
  {
    key: 'created_at',
    header: t('common.createdAt'),
    sortable: true,
    filter: { type: 'date', keyPrefix: 'created_at' },
    render: (row) => <span className="text-muted-foreground">{formatIsoDate(row.created_at)}</span>,
    csvAccessor: (row) => row.created_at,
  },
];
