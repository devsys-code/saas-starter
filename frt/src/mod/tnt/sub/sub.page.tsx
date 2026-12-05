import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/auth.ts';
import { CrudModulePage } from '../../../shr/cmp/tbl/crud-page.tsx';
import { useAuth } from '../../uth/uth.context.tsx';
import { SubscriptionDetail } from './sub.detail.tsx';
import { SubscriptionForm } from './sub.form.tsx';
import { getSubscriptionColumns } from './sub.list.tsx';
import { subscriptionService } from './sub.service.ts';
import type {
  CreateSubscriptionDto,
  Subscription,
  UpdateSubscriptionDto,
} from './sub.type.ts';

export const SubscriptionPage = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const canManage = hasAllowedRole(user?.role, APP_POLICY.tenantOnly);

  return (
    <CrudModulePage<Subscription, CreateSubscriptionDto, UpdateSubscriptionDto>
      title={t('sub.title')}
      entityName={t('sub.entity')}
      exportFilename="subscriptions"
      columns={getSubscriptionColumns(t)}
      service={subscriptionService}
      canWrite={canManage}
      canDelete={canManage}
      canRestore={canManage}
      getRecordLabel={(row) => row.plan_name}
      renderForm={(props) => <SubscriptionForm {...props} />}
      renderDetail={(row) => <SubscriptionDetail subscription={row} />}
    />
  );
};
