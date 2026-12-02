import { cn, Skeleton } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import PhotoManager from '@/components/media/PhotoManager';
import { usePostPhotos } from '@/hooks/posts/usePostPhotos';
import type { Post } from '@/types/posts/posts';

type Props = { post: Post; onChanged: () => Promise<void> };

export default function PostPhotos({ post, onChanged }: Props) {
  const view = usePostPhotos({ post, onChanged });
  return (
    <div className="border-t border-border pt-3">
      <p className={cn(textTones.identity, 'text-body font-semibold')}>{view.t('photos')}</p>
      {view.hint ? <p className="mt-1 text-label text-muted-foreground">{view.hint}</p> : null}
      {view.error ? <p role="alert" className="mt-2 text-label text-destructive">{view.error}</p> : null}
      {view.loading && view.photos.items.length === 0 ? <div className="mt-2 space-y-2"><Skeleton shape="block" /></div> : null}
      <div className="mt-2">
        <PhotoManager view={view.photos} reuse={post.propertyId ? { propertyId: post.propertyId, attach: view.attachReuse, onAttached: view.refresh } : undefined} />
      </div>
    </div>
  );
}
