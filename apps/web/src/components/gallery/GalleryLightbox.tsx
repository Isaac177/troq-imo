'use client';

import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import CarouselArrow from '@/components/gallery/CarouselArrow';
import CarouselTrack from '@/components/gallery/CarouselTrack';
import GalleryThumbs from '@/components/gallery/GalleryThumbs';
import type { usePostGallery } from '@/hooks/gallery/usePostGallery';
import { useLightbox } from '@/hooks/gallery/useLightbox';
import type { GalleryPhoto } from '@/types/gallery/gallery';

type Props = { gallery: ReturnType<typeof usePostGallery>; photos: GalleryPhoto[] };

export default function GalleryLightbox({ gallery, photos }: Props) {
  const view = useLightbox({ open: gallery.open, onClose: () => gallery.setOpen(false), onPrevious: gallery.full.previous, onNext: gallery.full.next });
  if (!view.mounted || typeof document === 'undefined') return null;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={gallery.labels.gallery} className={cn('fixed inset-0 z-[100] flex flex-col bg-black/95 text-white transition-opacity duration-300 ease-in-out', view.shown ? 'opacity-100' : 'opacity-0')}>
      <div className="flex h-12 shrink-0 items-center justify-between px-3 md:px-5">
        <p className="text-body tabular-nums text-white/80">{gallery.labels.counter}</p>
        <button type="button" onClick={() => gallery.setOpen(false)} aria-label={gallery.labels.close} title={gallery.labels.close} className="flex size-9 items-center justify-center rounded-full bg-white/10 transition-colors duration-200 ease-in-out hover:bg-white/20">
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <div className={cn('relative min-h-0 flex-1 transition-transform duration-300 ease-in-out', view.shown ? 'scale-100' : 'scale-95')}>
        <CarouselTrack carousel={gallery.full} index={gallery.index} className="cursor-grab">
          {photos.map((photo, position) => (
            <div key={photo.id} className="flex size-full shrink-0 items-center justify-center px-2 md:px-16">
              <img src={photo.url} alt={photo.alt} draggable={false} decoding="async" loading={Math.abs(position - gallery.index) <= 1 ? 'eager' : 'lazy'} className="max-h-full max-w-full object-contain" />
            </div>
          ))}
        </CarouselTrack>
        <CarouselArrow direction="previous" label={gallery.labels.previous} disabled={gallery.atStart} onClick={gallery.full.previous} className="max-md:hidden" />
        <CarouselArrow direction="next" label={gallery.labels.next} disabled={gallery.atEnd} onClick={gallery.full.next} className="max-md:hidden" />
      </div>
      <div className="shrink-0 px-3 pb-3 md:px-5">
        <GalleryThumbs photos={photos} index={gallery.index} onSelect={gallery.setIndex} show={gallery.labels.show} dark />
      </div>
    </div>,
    document.body,
  );
}
