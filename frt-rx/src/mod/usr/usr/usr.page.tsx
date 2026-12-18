import { type FormEvent, useState } from 'react';
import { useAuthSession } from '../../../cor/auth.ts';
import { ApiRequestError } from '../../../cor/http.ts';
import { useI18n } from '../../../cor/i18n-context.ts';
import { Button } from '../../../utl/frm/button.tsx';
import { Field } from '../../../utl/frm/field.tsx';
import { Input } from '../../../utl/frm/input.tsx';
import { Alert } from '../../../utl/uix/alert.tsx';
import { Badge } from '../../../utl/uix/badge.tsx';
import { Card } from '../../../utl/uix/card.tsx';
import { DetailField } from '../../../utl/uix/detail-field.tsx';
import { Loading } from '../../../utl/uix/loading.tsx';
import { userQueries } from './usr.service.ts';

export default function UserPage() {
  const { t } = useI18n();
  const session = useAuthSession();
  const userId = session?.user.id ?? '';
  const detailQuery = userQueries.useDetail(userId, true);
  const updateMut = userQueries.useUpdate();

  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId || updateMut.isPending) return;
    setError(null);
    setSaved(false);
    if (password.length < 6) {
      setError(t('user.validation.passwordMin'));
      return;
    }
    try {
      await updateMut.mutateAsync({ id: userId, payload: { password } });
      setPassword('');
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiRequestError || err instanceof Error ? err.message : t('error.generic'));
    }
  };

  if (detailQuery.isLoading) {
    return <Loading />;
  }

  const user = detailQuery.data;

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Card className="p-5">
        <h1 className="mb-4 text-sm font-semibold text-foreground">{t('nav.users')}</h1>
        <dl className="space-y-3">
          <DetailField label={t('user.field.email')}>{user?.email ?? session?.user.email ?? '—'}</DetailField>
          <DetailField label={t('user.field.role')}>
            <Badge variant="neutral">{user?.role ?? session?.user.role ?? '—'}</Badge>
          </DetailField>
        </dl>
      </Card>

      <Card className="p-5">
        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          {error && <Alert variant="danger">{error}</Alert>}
          {saved && <Alert variant="success">{t('common.saved')}</Alert>}

          <Field label={t('user.field.password')} htmlFor="self-password" required>
            <Input
              id="self-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </Field>

          <Button type="submit" variant="primary" size="md" disabled={updateMut.isPending}>
            {updateMut.isPending ? t('common.loading') : t('common.save')}
          </Button>
        </form>
      </Card>
    </div>
  );
}
