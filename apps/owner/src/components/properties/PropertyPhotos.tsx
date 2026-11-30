import { cn, Skeleton } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import PhotoManager from '@/components/media/PhotoManager';
import { usePropertyMedia } from '@/hooks/properties/usePropertyMedia';

type Props = { propertyId: string; onChanged: () => void };

export default function PropertyPhotos({ propertyId, onChanged }: Props) {
  const view = usePropertyMedia(propertyId, onChanged);
  return (
    <div className="border-t border-border pt-3">
      <p className={cn(textTones.identity, 'text-body font-semibold')}>{view.photos.labels.dropTitle}</p>
      {view.error ? <p role="alert" className="mt-2 text-label text-destructive">{view.error}</p> : null}
      {view.loading ? <div className="mt-2 space-y-2"><Skeleton shape="line" /><Skeleton shape="block" /></div> : null}
      <div className="mt-2">
        <PhotoManager view={view.photos} />
      </div>
    </div>
  );
}
