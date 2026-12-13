import { type FormEvent, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiRequestError } from '../../cor/http.ts';
import { useI18n } from '../../cor/i18n-context.ts';
import { Button } from '../../utl/frm/button.tsx';
import { Field } from '../../utl/frm/field.tsx';
import { Input } from '../../utl/frm/input.tsx';
import { Alert } from '../../utl/uix/alert.tsx';
import { Card } from '../../utl/uix/card.tsx';
import { Icon } from '../../utl/uix/icon.tsx';
import { authService } from './bse.service.ts';

export default function LoginPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tenantSlug, setTenantSlug] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    if (!email.trim() || !password) {
      setError(t('auth.validation.required'));
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    setError(null);
    try {
      await authService.login({ email, password, tenant_slug: tenantSlug });
      void navigate('/task', { replace: true });
    } catch (err) {
      setError(err instanceof ApiRequestError || err instanceof Error ? err.message : t('error.generic'));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-center py-2">
        <div className="flex select-none items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <Icon name="layers" size={16} />
          </span>
          <span className="text-base font-bold tracking-tight text-foreground">CoreOps</span>
        </div>
      </div>

      <Card className="p-5">
        <div className="mb-4 space-y-1">
          <h1 className="text-sm font-semibold text-foreground">{t('auth.loginTitle')}</h1>
          <p className="text-xs text-muted-foreground">{t('auth.loginSubtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          {error ? <Alert variant="danger">{error}</Alert> : null}

          <Field label={t('auth.tenantSlug')} htmlFor="login-slug">
            <Input
              id="login-slug"
              value={tenantSlug}
              onChange={(e) => setTenantSlug(e.target.value)}
              placeholder="acme-corp"
            />
          </Field>

          <Field label={t('auth.email')} htmlFor="login-email" required>
            <Input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@acme.com"
            />
          </Field>

          <Field label={t('auth.password')} htmlFor="login-password" required>
            <Input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </Field>

          <div className="pt-1">
            <Button type="submit" variant="primary" size="md" disabled={submitting} className="w-full">
              {submitting ? t('common.loading') : t('auth.loginAction')}
            </Button>
          </div>
        </form>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="font-medium text-primary hover:underline">
            {t('auth.goRegister')}
          </Link>
        </p>
      </Card>
    </div>
  );
}
