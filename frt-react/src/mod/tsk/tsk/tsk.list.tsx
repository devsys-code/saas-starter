import type { TranslationKey } from '../../../cor/i18n/translations.ts';
import type { ColumnDef } from '../../../shr/cmp/tbl/table.tsx';
import { TrafficStatusBadge } from '../../../shr/cmp/uix/status-badge.tsx';
import { formatDateOnly, formatIsoDate, shortUuid } from '../../../shr/utl/format.utl.ts';
import { formatTaskPrice } from './tsk.service.ts';
import type { Task, TaskPricingMap } from './tsk.type.ts';

type TranslateFn = (key: TranslationKey, vars?: Record<string, string | number>) => string;

export const getTaskColumns = (
  t: TranslateFn,
  pricingMap: TaskPricingMap = {},
): ColumnDef<Task>[] => [
  {
    key: 'title',
    header: t('tsk.titleCol'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'title', placeholder: t('common.search') },
    render: (row) => <span className="font-medium">{row.title}</span>,
    csvAccessor: (row) => row.title,
  },
  {
    key: 'price',
    header: t('tsk.price'),
    sortable: true,
    align: 'right',
    filter: { type: 'numberRange', minKey: 'price_min', maxKey: 'price_max' },
    render: (row) => {
      const formatted = formatTaskPrice(row.price, pricingMap[row.tenant_id]);
      return (
        <span className="font-mono font-medium">
          {formatted.primary}
          {formatted.converted ? (
            <span className="ml-1.5 text-[11px] text-muted-foreground">
              ({formatted.converted})
            </span>
          ) : null}
        </span>
      );
    },
    csvAccessor: (row) => {
      const formatted = formatTaskPrice(row.price, pricingMap[row.tenant_id]);
      return formatted.converted
        ? `${formatted.primary} (${formatted.converted})`
        : formatted.primary;
    },
  },
  {
    key: 'status',
    header: t('common.status'),
    sortable: true,
    filter: {
      type: 'select',
      key: 'status',
      options: [
        { value: 'green', label: t('status.green') },
        { value: 'yellow', label: t('status.yellow') },
        { value: 'red', label: t('status.red') },
      ],
    },
    render: (row) => <TrafficStatusBadge status={row.status} />,
    csvAccessor: (row) => row.status,
  },
  {
    key: 'due_date',
    header: t('tsk.dueCol'),
    sortable: true,
    filter: { type: 'date', keyPrefix: 'due_date' },
    render: (row) => <span className="text-muted-foreground">{formatDateOnly(row.due_date)}</span>,
    csvAccessor: (row) => row.due_date,
  },
  {
    key: 'user_id',
    header: t('tsk.assignedCol'),
    sortable: true,
    filter: { type: 'exact', key: 'user_id', placeholder: t('filter.exactPlaceholder') },
    render: (row) => (
      <span className="font-mono text-[11px] text-muted-foreground" title={row.user_id ?? undefined}>
        {shortUuid(row.user_id)}
      </span>
    ),
    csvAccessor: (row) => row.user_id,
  },
  {
    key: 'tenant_id',
    header: t('tnt.entity'),
    sortable: true,
    filter: { type: 'exact', key: 'tenant_id', placeholder: t('filter.exactPlaceholder') },
    render: (row) => (
      <span className="font-mono text-[11px] text-muted-foreground" title={row.tenant_id}>
        {shortUuid(row.tenant_id)}
      </span>
    ),
    csvAccessor: (row) => row.tenant_id,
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
