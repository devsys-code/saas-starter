import type { ReactNode } from 'react';
import { Icon } from './icon.tsx';

export type AlertVariant = 'info' | 'danger' | 'success';

const ALERT_CLASSES: Record<AlertVariant, string> = {
  info: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200',
  danger: 'border-danger/30 bg-danger/10 text-danger',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200',
};

export interface AlertProps {
  variant?: AlertVariant;
  children: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export function Alert({ variant = 'info', children, onDismiss, className = '' }: AlertProps) {
  return (
    <div
      role="alert"
      className={`flex items-start gap-2 rounded-md border px-3 py-2 text-xs ${ALERT_CLASSES[variant]} ${className}`.trim()}
    >
      <Icon
        name={variant === 'danger' ? 'alert' : variant === 'success' ? 'check' : 'info'}
        size={15}
        className="mt-0.5 shrink-0"
      />
      <div className="min-w-0 flex-1 leading-relaxed">{children}</div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar"
          className="cursor-pointer rounded p-0.5 opacity-80 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Icon name="close" size={13} />
        </button>
      ) : null}
    </div>
  );
}
