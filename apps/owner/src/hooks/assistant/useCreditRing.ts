import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { AssistantUsageView } from '@/hooks/assistant/useAssistantUsage';

export const useCreditRing = (view: AssistantUsageView) => {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: Event) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const rows = [
    { key: 'remaining', label: view.cardLabels.remaining, value: `${view.remaining} ${view.labels.unit}` },
    { key: 'bought', label: view.cardLabels.bought, value: `${view.bought} ${view.labels.unit}` },
    { key: 'price', label: view.cardLabels.price, value: view.price },
    { key: 'tokens', label: view.cardLabels.tokens, value: view.tokensPerCredit },
  ];

  return {
    ref,
    open,
    rows,
    enter: (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === 'mouse') setOpen(true);
    },
    leave: (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === 'mouse') setOpen(false);
    },
    show: () => setOpen(true),
  };
};

export type CreditRingView = ReturnType<typeof useCreditRing>;
