import type { ReactNode } from 'react';
import { Title } from '../lyt/adm/title.tsx';
import { Card } from '../uix/card.tsx';

export interface CrudPageProps {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function CrudPage({ title, actions, children }: CrudPageProps) {
  return (
    <section className="flex min-h-0 flex-1 flex-col gap-1 animate-slide-in">
      <Title title={title}>{actions}</Title>
      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</Card>
    </section>
  );
}
