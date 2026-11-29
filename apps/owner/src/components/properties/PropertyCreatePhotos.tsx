import { ImagePlus } from 'lucide-react';
import { Button, Num } from '@mungini/ui-web';
import PropertyCreatePhotoTile from '@/components/properties/PropertyCreatePhotoTile';
import type { PropertyCreateView } from '@/hooks/properties/usePropertyCreate';

type Props = { view: PropertyCreateView };

export default function PropertyCreatePhotos({ view }: Props) {
  const photos = view.photos;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-body text-muted-foreground">{view.labels.photosIntro}</p>
      <p className="text-label text-muted-foreground">{view.labels.photosLimit}</p>
      <div className="flex items-center gap-3">
        <Button asChild variant="outline" size="sm">
          <label>
            <ImagePlus aria-hidden="true" />
            {view.labels.choosePhotos}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png"
              className="sr-only"
              disabled={photos.running || view.busy || photos.total >= photos.maxFiles}
              onChange={(event) => {
                photos.add(Array.from(event.target.files ?? []));
                event.target.value = '';
              }}
            />
          </label>
        </Button>
        {photos.total > 0 ? <span className="text-label text-muted-foreground"><Num value={photos.total} /> / <Num value={photos.maxFiles} /> {view.labels.photoCount}</span> : null}
      </div>
      {photos.total > 0 ? <ul className="flex flex-col divide-y divide-border">{photos.items.map((item) => <PropertyCreatePhotoTile key={item.key} view={view} item={item} />)}</ul> : null}
    </div>
  );
}
