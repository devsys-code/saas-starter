import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/auth.ts';
import { CrudModulePage } from '../../../shr/cmp/tbl/crud-page.tsx';
import { useAuth } from '../../uth/uth.context.tsx';
import { TenantDetail } from './tnt.detail.tsx';
import { TenantForm } from './tnt.form.tsx';
import { getTenantColumns } from './tnt.list.tsx';
import { tenantService } from './tnt.service.ts';
import type { CreateTenantDto, Tenant, UpdateTenantDto } from './tnt.type.ts';

export const TenantPage = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const canManage = hasAllowedRole(user?.role, APP_POLICY.tenantOnly);

  return (
    <CrudModulePage<Tenant, CreateTenantDto, UpdateTenantDto>
      title={t('tnt.title')}
      entityName={t('tnt.entity')}
      exportFilename="tenants"
      columns={getTenantColumns(t)}
      service={tenantService}
      canWrite={canManage}
      canDelete={canManage}
      canRestore={canManage}
      getRecordLabel={(row) => row.name}
      renderForm={(props) => <TenantForm {...props} />}
      renderDetail={(row) => <TenantDetail tenant={row} />}
    />
  );
};
