import { Skeleton } from '@mungini/ui-web';
import PhotoManager from '@/components/media/PhotoManager';
import { usePropertyMedia } from '@/hooks/properties/usePropertyMedia';

type Props = { propertyId: string; onChanged: () => void };

export default function PropertyPhotos({ propertyId, onChanged }: Props) {
  const view = usePropertyMedia(propertyId, onChanged);
  return (
    <div>
      {view.error ? <p role="alert" className="mt-2 text-label text-destructive">{view.error}</p> : null}
      {view.loading ? <div className="mt-2 space-y-2"><Skeleton shape="line" /><Skeleton shape="block" /></div> : null}
      <div className="mt-2">
        <PhotoManager view={view.photos} />
      </div>
    </div>
  );
}
