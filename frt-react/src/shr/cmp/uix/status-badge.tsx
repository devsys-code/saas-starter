import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import type { TrafficStatus } from '../../../cor/ser/auth.ts';
import { Badge, type BadgeVariant } from './badge.tsx';

const TRAFFIC_CONFIG: Record<
  TrafficStatus,
  { key: 'status.green' | 'status.yellow' | 'status.red'; variant: BadgeVariant; dot: string }
> = {
  green: { key: 'status.green', variant: 'success', dot: 'bg-success' },
  yellow: { key: 'status.yellow', variant: 'warning', dot: 'bg-amber-500' },
  red: { key: 'status.red', variant: 'danger', dot: 'bg-danger' },
};

export const TrafficStatusBadge = ({ status }: { status: TrafficStatus }) => {
  const { t } = useI18n();
  const cfg = TRAFFIC_CONFIG[status] ?? TRAFFIC_CONFIG.yellow;
  return (
    <Badge variant={cfg.variant}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} aria-hidden="true" />
      {t(cfg.key)}
    </Badge>
  );
};

export const ActiveStatusBadge = ({ isActive }: { isActive: boolean }) => {
  const { t } = useI18n();
  return (
    <Badge variant={isActive ? 'success' : 'danger'}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-success' : 'bg-danger'}`}
        aria-hidden="true"
      />
      {isActive ? t('common.active') : t('common.deleted')}
    </Badge>
  );
};
