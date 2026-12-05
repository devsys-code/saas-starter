import { AlertCircle, X } from 'lucide-react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import type { ApiError } from '../../../cor/ser/http.ts';

export interface ErrorAlertProps {
  error: ApiError | string | string[] | null | undefined;
  onDismiss?: () => void;
  className?: string;
}

export const ErrorAlert = ({ error, onDismiss, className = '' }: ErrorAlertProps) => {
  const { t } = useI18n();
  if (!error) return null;

  const messages: string[] = Array.isArray(error)
    ? error
    : typeof error === 'string'
      ? [error]
      : error.messages.length > 0
        ? error.messages
        : [error.message];

  if (messages.length === 0) return null;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2 rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger ${className}`}
    >
      <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {messages.length === 1 ? (
          <p className="leading-relaxed">{messages[0]}</p>
        ) : (
          <ul className="list-disc space-y-0.5 pl-4">
            {messages.map((msg, idx) => (
              <li key={`${idx}-${msg}`}>{msg}</li>
            ))}
          </ul>
        )}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t('common.close')}
          className="rounded p-0.5 text-danger/80 hover:bg-danger/15 hover:text-danger focus-visible:outline-2 focus-visible:outline-ring"
        >
          <X size={13} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
};
