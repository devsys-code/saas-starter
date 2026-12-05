import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/auth.ts';
import { CrudModulePage } from '../../../shr/cmp/tbl/crud-page.tsx';
import { useAuth } from '../../uth/uth.context.tsx';
import { PersonDetail } from './per.detail.tsx';
import { PersonForm } from './per.form.tsx';
import { getPersonColumns } from './per.list.tsx';
import { personService } from './per.service.ts';
import type { CreatePersonDto, Person, UpdatePersonDto } from './per.type.ts';

export const PersonPage = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const canWrite = hasAllowedRole(user?.role, APP_POLICY.write);
  const canAdmin = hasAllowedRole(user?.role, APP_POLICY.adminOnly);

  return (
    <CrudModulePage<Person, CreatePersonDto, UpdatePersonDto>
      title={t('per.title')}
      entityName={t('per.entity')}
      exportFilename="people"
      columns={getPersonColumns(t)}
      service={personService}
      canWrite={canWrite}
      canDelete={canAdmin}
      canRestore={canAdmin}
      getRecordLabel={(row) => `${row.first_name} ${row.last_name}`}
      renderForm={(props) => <PersonForm {...props} />}
      renderDetail={(row) => <PersonDetail person={row} />}
    />
  );
};
