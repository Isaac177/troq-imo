'use client';

import { Heart } from 'lucide-react';
import { Button, cn } from '@mungini/ui-web';
import { useFavoriteButton } from '@/hooks/favorites/useFavoriteButton';

type Props = { offerId: string };

export default function FavoriteAction({ offerId }: Props) {
  const view = useFavoriteButton(offerId);

  return (
    <Button variant="outline" className="flex-1" aria-pressed={view.active} disabled={!view.ready} onClick={view.toggle} icon={<Heart className={cn('transition-all duration-300 ease-in-out', view.active && 'scale-110 fill-destructive text-destructive')} />}>
      {view.label}
    </Button>
  );
}
