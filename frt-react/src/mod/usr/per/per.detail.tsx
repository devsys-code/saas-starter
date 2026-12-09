import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { Badge } from '../../../shr/cmp/uix/badge.tsx';
import { DetailField } from '../../../shr/cmp/uix/detail-field.tsx';
import { DetailList } from '../../../shr/cmp/uix/detail-list.tsx';
import { MetadataBox } from '../../../shr/cmp/uix/metadata-box.tsx';
import type { Person } from './per.type.ts';

export const PersonDetail = ({ person }: { person: Person }) => {
  const { t } = useI18n();
  return (
    <div>
      <DetailList>
        <DetailField label={t('per.firstName')} value={person.first_name} />
        <DetailField label={t('per.lastName')} value={person.last_name} />
        <DetailField label={t('per.phone')} value={person.phone} />
        <DetailField label={t('usr.email')} value={person.email ?? '—'} />
        <DetailField label={t('auth.role')} value={person.role ?? '—'} />
        <DetailField
          label={t('usr.connected')}
          value={
            <Badge variant={person.is_connected ? 'success' : 'outline'}>
              {person.is_connected ? t('usr.connectedYes') : t('usr.connectedNo')}
            </Badge>
          }
        />
        <DetailField label="Tenant ID" value={person.tenant_id ?? '—'} mono />
        <DetailField label={t('per.userId')} value={person.user_id} mono />
      </DetailList>
      <MetadataBox record={person} />
    </div>
  );
};
