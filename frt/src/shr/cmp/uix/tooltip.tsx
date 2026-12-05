import type { ReactNode } from 'react';

export interface TooltipProps {
  text: string;
  children: ReactNode;
}

export const Tooltip = ({ text, children }: TooltipProps) => {
  return (
    <span className="group relative inline-flex items-center" title={text}>
      {children}
    </span>
  );
};
