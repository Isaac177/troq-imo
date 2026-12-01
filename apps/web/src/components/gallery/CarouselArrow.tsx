'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@mungini/ui-web';

type Props = { direction: 'previous' | 'next'; label: string; disabled: boolean; onClick: () => void; className?: string };

export default function CarouselArrow({ direction, label, disabled, onClick, className }: Props) {
  const Icon = direction === 'previous' ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        'absolute top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 text-foreground shadow-md backdrop-blur transition-all duration-300 ease-in-out hover:scale-110 disabled:pointer-events-none disabled:opacity-0',
        direction === 'previous' ? 'left-3' : 'right-3',
        className,
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}
