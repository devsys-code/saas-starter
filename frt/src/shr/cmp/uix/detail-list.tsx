import type { ReactNode } from 'react';

export const DetailList = ({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <dl className={`grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 ${className}`}>
      {children}
    </dl>
  );
};
