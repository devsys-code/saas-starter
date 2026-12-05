import { useI18n } from '../../cor/i18n/i18n.context.tsx';
import { Badge } from '../../shr/cmp/uix/badge.tsx';
import { Card, CardContent, CardHeader } from '../../shr/cmp/uix/card.tsx';
import { DetailField } from '../../shr/cmp/uix/detail-field.tsx';
import { DetailList } from '../../shr/cmp/uix/detail-list.tsx';
import { HeaderActions } from '../../shr/cmp/uix/header-actions.tsx';
import { MetadataBox } from '../../shr/cmp/uix/metadata-box.tsx';
import { useAuth } from './uth.context.tsx';

export const ProfilePage = () => {
  const { user } = useAuth();
  const { t } = useI18n();

  if (!user) return null;

  return (
    <div>
      <HeaderActions title={t('auth.profileTitle')} subtitle={t('auth.profileSubtitle')} />

      <Card>
        <CardHeader title={user.email} description={`${t('auth.role')}: ${user.role}`} />
        <CardContent>
          <DetailList>
            <DetailField label={t('auth.emailLabel')} value={user.email} />
            <DetailField label={t('auth.role')} value={<Badge variant="primary">{user.role}</Badge>} />
            <DetailField label={t('auth.tenantId')} value={user.tenant_id} mono fullWidth />
          </DetailList>

          <MetadataBox record={user} />
        </CardContent>
      </Card>
    </div>
  );
};
