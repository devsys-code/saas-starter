import { Building2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useI18n } from '../../cor/i18n/i18n.context.tsx';
import { normalizeApiError, type ApiError } from '../../cor/ser/http.ts';
import { Button } from '../../shr/cmp/frm/button.tsx';
import { Input } from '../../shr/cmp/frm/input.tsx';
import { BasePageLayout } from '../../shr/cmp/lyt/bse/page.tsx';
import { ErrorAlert } from '../../shr/cmp/uix/alert.tsx';
import { Card, CardContent } from '../../shr/cmp/uix/card.tsx';
import { Icon } from '../../shr/cmp/uix/icon.tsx';
import { tenantService } from '../tnt/tnt/tnt.service.ts';

export const RegisterTenantPage = () => {
  const navigate = useNavigate();
  const { t } = useI18n();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await tenantService.create({
        name: name.trim(),
        slug: slug.trim(),
      });
      setIsSubmitting(false);
      navigate('/login', { replace: true });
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
            {t('auth.registerTenantTitle')}
          </h1>

          {error ? <ErrorAlert error={error} /> : null}

          <form onSubmit={handleSubmit} className="space-y-2">
            <Input
              label={t('tnt.name')}
              inputSize="md"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Acme Corp"
              rightIcon={<Icon icon={Building2} size={14} />}
            />

            <Input
              label={t('tnt.slug')}
              inputSize="md"
              required
              maxLength={80}
              pattern="^[a-z0-9-]+$"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="acme-corp"
              hint={t('tnt.slugHintShort')}
            />

            <Button type="submit" isLoading={isSubmitting} className="w-full font-semibold">
              {t('auth.registerTenantSubmit')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </BasePageLayout>
  );
};
