'use client';

import type { ReactNode } from 'react';
import { cn } from '@mungini/ui-web';
import { useFilterParams } from '@/hooks/filters/useFilterParams';

type Props = { children: ReactNode };

export default function ResultsFrame({ children }: Props) {
  const params = useFilterParams();

  return <div className={cn('flex flex-col gap-4 transition-opacity duration-200 ease-in-out', params.pending && 'pointer-events-none opacity-60')}>{children}</div>;
}
