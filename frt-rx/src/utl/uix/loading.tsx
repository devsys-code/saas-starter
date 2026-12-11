export interface LoadingProps {
  label?: string;
  className?: string;
}

export function Loading({ label = 'Cargando...', className = '' }: LoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center gap-2.5 py-10 text-sm text-muted-foreground ${className}`}
    >
      <span className="size-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      <span>{label}</span>
    </div>
  );
}
