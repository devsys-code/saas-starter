import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/auth.ts';
import { CrudModulePage } from '../../../shr/cmp/tbl/crud-page.tsx';
import { useAuth } from '../../uth/uth.context.tsx';
import { ExchangeRateDetail } from './fxr.detail.tsx';
import { ExchangeRateForm } from './fxr.form.tsx';
import { getExchangeRateColumns } from './fxr.list.tsx';
import { exchangeRateService } from './fxr.service.ts';
import type {
  CreateExchangeRateDto,
  ExchangeRate,
  UpdateExchangeRateDto,
} from './fxr.type.ts';

export const ExchangeRatePage = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const canManage = hasAllowedRole(user?.role, APP_POLICY.tenantOnly);

  return (
    <CrudModulePage<ExchangeRate, CreateExchangeRateDto, UpdateExchangeRateDto>
      title={t('fxr.title')}
      entityName={t('fxr.entity')}
      exportFilename="exchange-rates"
      columns={getExchangeRateColumns(t)}
      service={exchangeRateService}
      canWrite={canManage}
      canDelete={canManage}
      canRestore={canManage}
      getRecordLabel={(row) => `${row.rate} (${row.source ?? row.effective_at.slice(0, 10)})`}
      renderForm={(props) => <ExchangeRateForm {...props} />}
      renderDetail={(row) => <ExchangeRateDetail exchangeRate={row} />}
    />
  );
};
