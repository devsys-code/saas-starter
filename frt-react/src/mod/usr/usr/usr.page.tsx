import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/auth.ts';
import { CrudModulePage } from '../../../shr/cmp/tbl/crud-page.tsx';
import { useAuth } from '../../uth/uth.context.tsx';
import { UserDetail } from './usr.detail.tsx';
import { UserForm } from './usr.form.tsx';
import { getUserColumns } from './usr.list.tsx';
import { userService } from './usr.service.ts';
import type { CreateUserDto, UpdateUserDto, UserRecord } from './usr.type.ts';

export const UserPage = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const canManage = hasAllowedRole(user?.role, APP_POLICY.adminOnly);

  return (
    <CrudModulePage<UserRecord, CreateUserDto, UpdateUserDto>
      title={t('usr.title')}
      entityName={t('usr.entity')}
      exportFilename="users"
      columns={getUserColumns(t)}
      service={userService}
      canCreate={false}
      canWrite={canManage}
      canDelete={false}
      canRestore={false}
      getRecordLabel={(row) => row.email}
      renderForm={(props) => <UserForm {...props} />}
      renderDetail={(row) => <UserDetail user={row} />}
    />
  );
};
