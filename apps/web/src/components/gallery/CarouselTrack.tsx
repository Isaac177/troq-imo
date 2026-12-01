'use client';

import type { ReactNode } from 'react';
import { cn } from '@mungini/ui-web';
import type { useCarousel } from '@/hooks/carousel/useCarousel';

type Props = { carousel: ReturnType<typeof useCarousel>; index: number; onActivate?: () => void; className?: string; children: ReactNode };

export default function CarouselTrack({ carousel, index, onActivate, className, children }: Props) {
  return (
    <div
      ref={carousel.surface}
      {...carousel.handlers}
      onClick={() => {
        if (onActivate && !carousel.didDrag()) onActivate();
      }}
      className={cn('size-full touch-pan-y select-none overflow-hidden overscroll-x-contain', onActivate && 'cursor-zoom-in', className)}
    >
      <div
        className={cn('flex size-full', carousel.dragging ? 'cursor-grabbing' : 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none')}
        style={{ transform: `translate3d(calc(${-index * 100}% + ${carousel.dragX}px), 0, 0)` }}
      >
        {children}
      </div>
    </div>
  );
}
