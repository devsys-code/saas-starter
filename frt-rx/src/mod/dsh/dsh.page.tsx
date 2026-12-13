import { Link } from 'react-router-dom';
import { useI18n } from '../../cor/i18n-context.ts';
import { Title } from '../../utl/lyt/adm/title.tsx';
import { Card } from '../../utl/uix/card.tsx';
import { Icon } from '../../utl/uix/icon.tsx';

export default function DashboardPage() {
  const { t } = useI18n();

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-1">
      <Title title="Dashboard" />

      <Card className="p-4">
        <div className="flex items-start gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon name="dashboard" size={16} />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="text-xs font-semibold text-foreground">CoreOps Dashboard</h2>
            <p className="text-xs text-muted-foreground">
              {t('dashboard.subtitle')}
            </p>
            <div className="pt-2">
              <Link
                to="/task"
                className="inline-flex h-6.25 items-center gap-1.5 rounded bg-primary px-2.5 text-xs font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
              >
                <Icon name="tasks" size={13} />
                <span>{t('dashboard.goTo')}</span>
              </Link>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
