import { Skeleton } from '@mungini/ui-web';
import { useAdminPropertyPhotos } from '@/hooks/properties/useAdminPropertyPhotos';

type Props = { propertyId: string };

export default function AdminPropertyPhotos({ propertyId }: Props) {
  const view = useAdminPropertyPhotos(propertyId);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-body font-semibold text-foreground">{view.labels.title}</p>
      {view.loading && view.photos.length === 0 ? <Skeleton shape="block" /> : null}
      {!view.loading && view.photos.length === 0 ? <p className="text-label text-muted-foreground">{view.labels.empty}</p> : null}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {view.photos.map((photo) => (
          <li key={photo.id} className="relative">
            {photo.url ? <img src={photo.url} alt={view.altFor(photo)} loading="lazy" className="aspect-[4/3] w-full rounded-md object-cover" /> : <div className="flex aspect-[4/3] w-full items-center justify-center rounded-md bg-muted text-label text-muted-foreground">{photo.fileName}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}
