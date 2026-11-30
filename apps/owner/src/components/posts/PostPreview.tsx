import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Skeleton } from '@mungini/ui-web';
import { usePostPreview } from '@/hooks/posts/usePostPreview';
import type { Post } from '@/types/posts/posts';

export default function PostPreview({ post }: { post: Post }) {
  const view = usePostPreview(post);
  return (
    <div className="flex flex-col gap-4">
      {view.loading ? <Skeleton shape="block" /> : null}
      {!view.loading && view.photos.length === 0 ? <p className="text-label text-muted-foreground">{view.labels.noPhotos}</p> : null}
      {view.photos.length > 0 ? (
        <ul className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {view.photos.map((photo, index) => (
            <li key={photo.id} className={index === 0 ? 'col-span-2 md:col-span-3' : ''}>
              <img src={photo.url ?? ''} alt={view.altFor(photo)} className={index === 0 ? 'h-56 w-full rounded-lg object-cover md:h-80' : 'h-28 w-full rounded-lg object-cover md:h-40'} />
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex flex-col gap-1">
        <p className="text-label text-muted-foreground">{view.kind}</p>
        <p className="text-title font-semibold text-foreground">{view.title}</p>
        <p className={cn(textTones.count, 'text-body font-medium tabular-nums')}>{view.price}</p>
        <p className="text-label text-muted-foreground">{view.place}</p>
      </div>
      {view.facts.length > 0 ? (
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {view.facts.map((fact) => (
            <div key={fact.key}><dt className="text-label text-muted-foreground">{fact.label}</dt><dd className="text-body tabular-nums text-foreground">{fact.value}</dd></div>
          ))}
        </dl>
      ) : null}
      {view.description ? <p className="whitespace-pre-line text-body text-foreground">{view.description}</p> : null}
      {view.amenities.length > 0 ? <div><p className="text-body font-semibold text-foreground">{view.labels.amenities}</p><ul className="mt-1 flex flex-wrap gap-1">{view.amenities.map((name) => <li key={name} className="rounded-md bg-muted px-2 py-1 text-label text-muted-foreground">{name}</li>)}</ul></div> : null}
      {view.rules || view.pets || view.smoking ? <div className="flex flex-col gap-1"><p className="text-body font-semibold text-foreground">{view.labels.rules}</p>{view.rules ? <p className="whitespace-pre-line text-body text-muted-foreground">{view.rules}</p> : null}{view.pets ? <p className="text-label text-muted-foreground">{view.labels.pets}: {view.pets}</p> : null}{view.smoking ? <p className="text-label text-muted-foreground">{view.labels.smoking}: {view.smoking}</p> : null}</div> : null}
    </div>
  );
}
