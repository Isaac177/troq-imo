'use client';

import { cn } from '@mungini/ui-web';
import { useThumbScroll } from '@/hooks/gallery/useThumbScroll';
import type { GalleryPhoto } from '@/types/gallery/gallery';

type Props = { photos: GalleryPhoto[]; index: number; onSelect: (index: number) => void; show: (position: number) => string; dark?: boolean };

export default function GalleryThumbs({ photos, index, onSelect, show, dark = false }: Props) {
  const strip = useThumbScroll(index);

  return (
    <div ref={strip} className="no-scrollbar flex gap-2 overflow-x-auto scroll-smooth px-1 py-1.5">
      {photos.map((photo, position) => {
        const active = position === index;
        return (
          <button
            key={photo.id}
            type="button"
            data-thumb={position}
            onClick={() => onSelect(position)}
            aria-label={show(position + 1)}
            aria-current={active}
            className={cn(
              'relative h-14 w-[76px] shrink-0 overflow-hidden rounded-lg transition-all duration-300 ease-in-out md:h-[60px] md:w-[88px]',
              active ? 'scale-100 opacity-100 ring-2 ring-primary ring-offset-2' : 'scale-95 opacity-60 hover:scale-100 hover:opacity-100',
              dark ? 'ring-offset-black' : 'ring-offset-background',
            )}
          >
            <img src={photo.url} alt="" loading="lazy" decoding="async" draggable={false} className="size-full object-cover" />
          </button>
        );
      })}
    </div>
  );
}
