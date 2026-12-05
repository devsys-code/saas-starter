import { User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useI18n } from '../../cor/i18n/i18n.context.tsx';
import { normalizeApiError, type ApiError } from '../../cor/ser/http.ts';
import { Button } from '../../shr/cmp/frm/button.tsx';
import { Input } from '../../shr/cmp/frm/input.tsx';
import { PasswordInput } from '../../shr/cmp/frm/password-input.tsx';
import { BasePageLayout } from '../../shr/cmp/lyt/bse/page.tsx';
import { ErrorAlert } from '../../shr/cmp/uix/alert.tsx';
import { Card, CardContent } from '../../shr/cmp/uix/card.tsx';
import { Icon } from '../../shr/cmp/uix/icon.tsx';
import { useAuth } from './uth.context.tsx';

export const LoginPage = () => {
  const { login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await login({ email, password });
      setIsSubmitting(false);
      navigate('/', { replace: true });
    } catch (err) {
      setError(normalizeApiError(err));
      setIsSubmitting(false);
    }
  };

  return (
    <BasePageLayout>
      <Card className="w-full max-w-sm">
        <CardContent className="space-y-4">
          <h1 className="text-xl font-bold leading-tight tracking-tight text-foreground text-center">
            {t('auth.loginTitle')}
          </h1>

          {error ? <ErrorAlert error={error} /> : null}

          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              label={t('auth.emailLabel')}
              hideLabel
              inputSize="md"
              type="email"
              autoComplete="email"
              required
              maxLength={150}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('auth.emailPlaceholder')}
              rightIcon={<Icon icon={User} size={14} />}
            />

            <PasswordInput
              label={t('auth.passwordLabel')}
              hideLabel
              inputSize="md"
              autoComplete="current-password"
              required
              minLength={1}
              maxLength={100}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('auth.passwordPlaceholder')}
            />

            <Button type="submit" isLoading={isSubmitting} className="w-full font-semibold">
              {t('auth.loginTitle')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </BasePageLayout>
  );
};
