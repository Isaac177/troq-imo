'use client';

import { Expand, ImageOff } from 'lucide-react';
import CarouselArrow from '@/components/gallery/CarouselArrow';
import CarouselTrack from '@/components/gallery/CarouselTrack';
import GalleryLightbox from '@/components/gallery/GalleryLightbox';
import GalleryThumbs from '@/components/gallery/GalleryThumbs';
import { usePostGallery } from '@/hooks/gallery/usePostGallery';
import type { GalleryPhoto } from '@/types/gallery/gallery';

type Props = { photos: GalleryPhoto[]; empty: string };

export default function PostGallery({ photos, empty }: Props) {
  const gallery = usePostGallery(photos.length);

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-card bg-muted text-muted-foreground md:aspect-[16/10]">
        <ImageOff className="size-8" aria-hidden="true" />
        <p className="text-body">{empty}</p>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-card bg-muted md:aspect-[16/10]">
        <CarouselTrack carousel={gallery.main} index={gallery.index} onActivate={() => gallery.setOpen(true)}>
          {photos.map((photo, position) => (
            <div key={photo.id} className="size-full shrink-0">
              <img src={photo.url} alt={photo.alt} draggable={false} data-post-photo="" loading={position === 0 ? 'eager' : 'lazy'} decoding="async" className="size-full object-cover" />
            </div>
          ))}
        </CarouselTrack>
        <CarouselArrow direction="previous" label={gallery.labels.previous} disabled={gallery.atStart} onClick={gallery.main.previous} className="max-md:hidden md:opacity-0 md:group-hover:opacity-100" />
        <CarouselArrow direction="next" label={gallery.labels.next} disabled={gallery.atEnd} onClick={gallery.main.next} className="max-md:hidden md:opacity-0 md:group-hover:opacity-100" />
        <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-label tabular-nums text-white backdrop-blur">{gallery.labels.counter}</p>
        <button
          type="button"
          onClick={() => gallery.setOpen(true)}
          aria-label={gallery.labels.fullscreen}
          title={gallery.labels.fullscreen}
          className="absolute bottom-3 right-3 flex size-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-all duration-300 ease-in-out hover:scale-110"
        >
          <Expand className="size-4" aria-hidden="true" />
        </button>
      </div>
      {photos.length > 1 ? <GalleryThumbs photos={photos} index={gallery.index} onSelect={gallery.setIndex} show={gallery.labels.show} /> : null}
      <GalleryLightbox gallery={gallery} photos={photos} />
    </div>
  );
}
