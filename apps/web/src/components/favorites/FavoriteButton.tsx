'use client';

import { Heart } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { useFavoriteButton } from '@/hooks/favorites/useFavoriteButton';

type Props = { offerId: string; className?: string };

export default function FavoriteButton({ offerId, className }: Props) {
  const view = useFavoriteButton(offerId);

  return (
    <button
      type="button"
      onClick={view.toggle}
      disabled={!view.ready}
      aria-pressed={view.active}
      aria-label={view.label}
      title={view.label}
      className={cn(
        'flex size-8 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur transition-all duration-300 ease-in-out hover:scale-110 disabled:opacity-60 motion-reduce:transition-none',
        view.active
          ? 'pointer-events-auto translate-x-0 opacity-100'
          : 'pointer-events-none translate-x-12 opacity-0 group-focus-within:pointer-events-auto group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100 pointer-coarse:pointer-events-auto pointer-coarse:translate-x-0 pointer-coarse:opacity-100',
        className,
      )}
    >
      <Heart className={cn('size-4 transition-all duration-300 ease-in-out', view.active ? 'scale-110 fill-destructive text-destructive' : 'scale-100')} aria-hidden="true" />
    </button>
  );
}
