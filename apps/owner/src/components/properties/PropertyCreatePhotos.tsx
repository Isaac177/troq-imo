import AiFieldHint from '@/components/properties/AiFieldHint';
import PhotoManager from '@/components/media/PhotoManager';
import type { PropertyCreateView } from '@/hooks/properties/usePropertyCreate';

type Props = { view: PropertyCreateView };

export default function PropertyCreatePhotos({ view }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-body text-muted-foreground">{view.labels.photosIntro}</p>
      <p className="text-label text-muted-foreground">{view.labels.photosLimit}</p>
      <PhotoManager view={view.photos} disabled={view.busy} />
      {view.photos.total > 0 ? <AiFieldHint text={view.assist.photosHint().text} busy={view.assist.photosHint().busy} onClick={view.assist.photosHint().onClick} /> : null}
    </div>
  );
}
