export type TrafficStatus = 'red' | 'yellow' | 'green';

const STATUS_DOT: Record<TrafficStatus, string> = {
  red: 'bg-red-500',
  yellow: 'bg-amber-500',
  green: 'bg-emerald-500',
};

export interface StatusBadgeProps {
  status: TrafficStatus;
  label: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  return (
    <span
      role="img"
      title={label}
      aria-label={label}
      className="flex w-full items-center justify-center"
    >
      <span className={`size-2.5 rounded-full ${STATUS_DOT[status]}`} aria-hidden="true" />
    </span>
  );
}
