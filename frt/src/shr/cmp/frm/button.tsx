import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
export type ButtonSize = 'xs' | 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary hover:bg-primary-hover text-primary-foreground shadow-xs',
  secondary: 'bg-secondary hover:bg-accent text-secondary-foreground',
  outline: 'border border-border bg-surface text-muted hover:text-foreground hover:bg-accent',
  danger: 'bg-danger hover:bg-danger-hover text-destructive-foreground',
  ghost: 'text-muted-foreground hover:text-foreground hover:bg-accent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'h-[25px] px-2 py-0 text-[11px] gap-1',
  sm: 'h-[25px] px-2.5 py-0 text-xs gap-1.5',
  md: 'h-[25px] px-3.5 py-0 text-xs gap-1.5',
};

export const Button = ({
  variant = 'primary',
  size = 'sm',
  isLoading = false,
  type = 'button',
  disabled,
  className = '',
  children,
  ...rest
}: ButtonProps) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center rounded font-medium leading-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...rest}
    >
      {isLoading ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
};
