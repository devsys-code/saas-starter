import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/auth.ts';
import { CrudModulePage } from '../../../shr/cmp/tbl/crud-page.tsx';
import { useAuth } from '../../uth/uth.context.tsx';
import { CurrencyDetail } from './cur.detail.tsx';
import { CurrencyForm } from './cur.form.tsx';
import { getCurrencyColumns } from './cur.list.tsx';
import { currencyService } from './cur.service.ts';
import type { CreateCurrencyDto, Currency, UpdateCurrencyDto } from './cur.type.ts';

export const CurrencyPage = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const canManage = hasAllowedRole(user?.role, APP_POLICY.tenantOnly);

  return (
    <CrudModulePage<Currency, CreateCurrencyDto, UpdateCurrencyDto>
      title={t('cur.title')}
      entityName={t('cur.entity')}
      exportFilename="currencies"
      columns={getCurrencyColumns(t)}
      service={currencyService}
      canWrite={canManage}
      canDelete={canManage}
      canRestore={canManage}
      getRecordLabel={(row) => `${row.code} - ${row.name}`}
      renderForm={(props) => <CurrencyForm {...props} />}
      renderDetail={(row) => <CurrencyDetail currency={row} />}
    />
  );
};
