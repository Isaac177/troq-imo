import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Skeleton } from '@mungini/ui-web';
import PostContentSections from '@/components/posts/PostContentSections';
import PostRevisionDiff from '@/components/posts/PostRevisionDiff';
import type { PostReviewView } from '@/hooks/posts/usePostReview';

type Props = { view: PostReviewView };

export default function PostReviewBody({ view }: Props) {
  const t = view.labels.t;
  const post = view.post;
  if (view.loading && !post) return <div className="space-y-2"><Skeleton shape="line" /><Skeleton shape="block" /></div>;
  if (!post) return view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null;
  return (
    <div className="flex flex-col gap-4">
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      {view.content ? <PostContentSections view={view.content} /> : null}
      {view.isRevision ? <p className="text-label font-medium text-tone-attention">{t('revisionOfLive')}</p> : null}
      {view.isRevision ? <PostRevisionDiff view={view} /> : null}
      {view.isRevision && view.revision && view.revision.photos.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-body font-semibold text-foreground">{t('compareProposed')}: {t('photos')}</p>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {view.revision.photos.map((photo: { id: string; url?: string | null; altEn: string; altFr: string }) => (
              <li key={photo.id}><img src={photo.url ?? ''} alt={photo.altEn || photo.altFr} className="aspect-[4/3] w-full rounded-md object-cover" /></li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="flex flex-col gap-2">
        <p className={cn(textTones.identity, 'text-body font-semibold')}>{t('photos')}</p>
        {post.photos.length === 0 ? <p className="text-label text-muted-foreground">{t('noPhotos')}</p> : null}
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {post.photos.map((photo) => (
            <li key={photo.id}><img src={photo.url} alt={photo.altEn || photo.altFr} className="aspect-[4/3] w-full rounded-md object-cover" /></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
