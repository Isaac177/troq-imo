import type { ReactNode } from 'react';

type Props = { title: string; children: ReactNode };

export default function PostSection({ title, children }: Props) {
  return (
    <section className="flex flex-col gap-3 py-6 first:pt-0">
      <h2 className="text-title font-semibold">{title}</h2>
      {children}
    </section>
  );
}
