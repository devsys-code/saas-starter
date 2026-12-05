import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import type { ApiError } from '../../../cor/ser/http.ts';
import { ErrorAlert } from './alert.tsx';
import { IconButton } from './icon.tsx';

export interface FormModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  error?: ApiError | string | string[] | null;
  onDismissError?: () => void;
  maxWidthClass?: string;
  children: ReactNode;
}

export const FormModal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  error,
  onDismissError,
  maxWidthClass = 'max-w-lg',
  children,
}: FormModalProps) => {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      }
    } else if (dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className={`m-auto flex max-h-[90dvh] w-[calc(100%-1rem)] sm:w-[calc(100%-2rem)] ${maxWidthClass} flex-col overflow-hidden rounded-lg border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-[1px] animate-fade-in`}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-secondary px-3 py-1">
        <div className="min-w-0">
          <h2 id={titleId} className="truncate text-xs font-semibold leading-tight text-foreground">
            {title}
          </h2>
          {subtitle ? (
            <p className="truncate text-[11px] leading-tight text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        <IconButton icon={X} label={t('common.close')} size={13} onClick={onClose} />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-3 py-2 global-scroll">
        {error ? <ErrorAlert error={error} onDismiss={onDismissError} className="mb-2" /> : null}
        {children}
      </div>
    </dialog>
  );
};
