'use client';

import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { useFilterGroup } from '@/hooks/filters/useFilterGroup';

type Props = { title: string; defaultOpen: boolean; children: ReactNode };

export default function FilterGroup({ title, defaultOpen, children }: Props) {
  const group = useFilterGroup(defaultOpen);

  return (
    <section className="flex flex-col py-3">
      <button type="button" onClick={group.toggle} aria-expanded={group.open} className="flex h-8 w-full items-center justify-between text-left text-body font-semibold transition-colors duration-200 ease-in-out hover:text-primary">
        {title}
        <ChevronDown className={cn('size-4 text-muted-foreground transition-transform duration-300 ease-in-out', group.open && 'rotate-180')} aria-hidden="true" />
      </button>
      <div className="smooth-collapse" data-open={group.open}>
        <div className="pt-2">{children}</div>
      </div>
    </section>
  );
}
