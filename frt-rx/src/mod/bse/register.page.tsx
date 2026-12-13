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

export default function RegisterPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [tenantName, setTenantName] = useState('');
  const [tenantSlug, setTenantSlug] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    if (!tenantName.trim() || !tenantSlug.trim() || !firstName.trim() || !lastName.trim() || !email.trim() || password.length < 6) {
      setError(t('auth.validation.registerRequired'));
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    setError(null);
    try {
      await authService.registerTenant({
        tenant_name: tenantName,
        tenant_slug: tenantSlug,
        first_name: firstName,
        last_name: lastName,
        email,
        password,
      });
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
          <h1 className="text-sm font-semibold text-foreground">{t('auth.registerTitle')}</h1>
          <p className="text-xs text-muted-foreground">{t('auth.registerSubtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
          {error ? <Alert variant="danger">{error}</Alert> : null}

          <div className="grid grid-cols-2 gap-2">
            <Field label={t('auth.tenantName')} htmlFor="reg-tname" required>
              <Input
                id="reg-tname"
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                placeholder="Acme Corp"
              />
            </Field>
            <Field label={t('auth.tenantSlug')} htmlFor="reg-tslug" required>
              <Input
                id="reg-tslug"
                value={tenantSlug}
                onChange={(e) => setTenantSlug(e.target.value)}
                placeholder="acme-corp"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Field label={t('auth.firstName')} htmlFor="reg-fname" required>
              <Input
                id="reg-fname"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Ada"
              />
            </Field>
            <Field label={t('auth.lastName')} htmlFor="reg-lname" required>
              <Input
                id="reg-lname"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Lovelace"
              />
            </Field>
          </div>

          <Field label={t('auth.email')} htmlFor="reg-email" required>
            <Input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@acme.com"
            />
          </Field>

          <Field label={t('auth.password')} htmlFor="reg-password" required>
            <Input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </Field>

          <div className="pt-1">
            <Button type="submit" variant="primary" size="md" disabled={submitting} className="w-full">
              {submitting ? t('common.loading') : t('auth.registerAction')}
            </Button>
          </div>
        </form>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            {t('auth.goLogin')}
          </Link>
        </p>
      </Card>
    </div>
  );
}
