import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { Badge } from '../../../shr/cmp/uix/badge.tsx';
import { DetailField } from '../../../shr/cmp/uix/detail-field.tsx';
import { DetailList } from '../../../shr/cmp/uix/detail-list.tsx';
import { MetadataBox } from '../../../shr/cmp/uix/metadata-box.tsx';
import type { UserRecord } from './usr.type.ts';

export const UserDetail = ({ user }: { user: UserRecord }) => {
  const { t } = useI18n();
  return (
    <div>
      <DetailList>
        <DetailField label={t('auth.emailLabel')} value={user.email} />
        <DetailField label={t('auth.role')} value={<Badge variant="primary">{user.role}</Badge>} />
        <DetailField
          label={t('usr.connected')}
          value={
            <Badge variant={user.is_connected ? 'success' : 'outline'}>
              {user.is_connected ? t('usr.connectedYes') : t('usr.connectedNo')}
            </Badge>
          }
        />
        <DetailField label="Tenant ID" value={user.tenant_id} mono fullWidth />
      </DetailList>
      <MetadataBox record={user} />
    </div>
  );
};
