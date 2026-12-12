import { useEffect, useId, type ReactNode } from 'react';
import { useI18n } from '../../cor/i18n-context.ts';
import { IconButton } from './icon.tsx';

export interface ModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalProps) {
  const { t } = useI18n();
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 backdrop-blur-[1px] animate-fade-in sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`flex max-h-[90dvh] w-[calc(100%-1rem)] ${maxWidthClass} flex-col overflow-hidden rounded-lg border border-border bg-surface text-foreground shadow-2xl sm:w-[calc(100%-2rem)]`}
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-secondary px-3 py-1">
          <div className="min-w-0">
            <h2 id={titleId} className="truncate text-xs font-semibold leading-tight text-foreground">
              {title}
            </h2>
            {subtitle ? (
              <p className="truncate text-2xs leading-tight text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
          <IconButton name="close" label={t('common.close')} size={13} onClick={onClose} />
        </div>
        <div className="global-scroll min-h-0 flex-1 overflow-y-auto px-3 py-2">{children}</div>
      </div>
    </div>
  );
}
