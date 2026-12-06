import type { ReactNode } from 'react';

type Props = { title: string; children: ReactNode };

export default function InsightsPanel({ title, children }: Props) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <h3 className="text-body font-semibold text-foreground">{title}</h3>
      {children}
    </div>
  );
}
