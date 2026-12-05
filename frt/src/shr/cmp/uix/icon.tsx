import type { LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';

export interface IconProps {
  icon: LucideIcon;
  size?: number;
  strokeWidth?: number;
  className?: string;
  spin?: boolean;
}

export const Icon = ({
  icon: LucideComponent,
  size = 14,
  strokeWidth = 1.75,
  className = '',
  spin = false,
}: IconProps) => {
  return (
    <LucideComponent
      size={size}
      strokeWidth={strokeWidth}
      style={{ width: size, height: size }}
      aria-hidden="true"
      className={`shrink-0 transition-transform duration-150 ${
        spin ? 'animate-spin' : ''
      } ${className}`.trim()}
    />
  );
};

export type IconButtonVariant = 'ghost' | 'info' | 'warning' | 'danger' | 'success' | 'primary';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: LucideIcon;
  label: string;
  size?: number;
  variant?: IconButtonVariant;
  spin?: boolean;
}

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  ghost: 'text-muted-foreground hover:text-foreground hover:bg-accent',
  info: 'text-sky-600 dark:text-sky-400 hover:bg-sky-500/15',
  warning: 'text-amber-600 dark:text-amber-400 hover:bg-amber-500/15',
  danger: 'text-red-600 dark:text-red-400 hover:bg-red-500/15',
  success: 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/15',
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
};

export const IconButton = ({
  icon,
  label,
  size = 14,
  variant = 'ghost',
  spin = false,
  className = '',
  type = 'button',
  style,
  ...props
}: IconButtonProps) => (
  <button
    type={type}
    title={label}
    aria-label={label}
    style={{ width: size + 8, height: size + 8, ...style }}
    {...props}
    className={`group inline-flex items-center justify-center rounded-md p-0 transition-colors duration-150 active:scale-95 disabled:opacity-40 cursor-pointer shrink-0 ${VARIANT_CLASSES[variant]} ${className}`.trim()}
  >
    <Icon icon={icon} size={size} spin={spin} className="group-hover:scale-110" />
  </button>
);
