import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/auth.ts';
import { CrudModulePage } from '../../../shr/cmp/tbl/crud-page.tsx';
import { useAuth } from '../../uth/uth.context.tsx';
import { PaymentDetail } from './pay.detail.tsx';
import { PaymentForm } from './pay.form.tsx';
import { getPaymentColumns } from './pay.list.tsx';
import { paymentService } from './pay.service.ts';
import type { CreatePaymentDto, Payment, UpdatePaymentDto } from './pay.type.ts';

export const PaymentPage = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const canManage = hasAllowedRole(user?.role, APP_POLICY.tenantOnly);

  return (
    <CrudModulePage<Payment, CreatePaymentDto, UpdatePaymentDto>
      title={t('pay.title')}
      entityName={t('pay.entity')}
      exportFilename="payments"
      columns={getPaymentColumns(t)}
      service={paymentService}
      canWrite={canManage}
      canDelete={canManage}
      canRestore={canManage}
      getRecordLabel={(row) => `${row.amount} ${row.currency}`}
      renderForm={(props) => <PaymentForm {...props} />}
      renderDetail={(row) => <PaymentDetail payment={row} />}
    />
  );
};
