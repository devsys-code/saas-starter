import { Loader2 } from 'lucide-react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';

export const LoadingSpinner = ({
  size = 16,
  className = '',
  label,
}: {
  size?: number;
  className?: string;
  label?: string;
}) => {
  const { t } = useI18n();
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs text-muted-foreground ${className}`}>
      <Loader2 size={size} className="animate-spin" aria-hidden="true" />
      <span className="sr-only">{label ?? t('common.loading')}</span>
    </span>
  );
};

export const PageLoading = ({ message }: { message?: string }) => {
  const { t } = useI18n();
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-2 text-xs text-muted-foreground">
      <Loader2 size={20} className="animate-spin text-primary" aria-hidden="true" />
      <span>{message ?? t('auth.loadingModule')}</span>
    </div>
  );
};
