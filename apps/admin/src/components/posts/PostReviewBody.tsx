import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Skeleton, StatusDot } from '@mungini/ui-web';
import { formatCdf } from '@mungini/utils';
import PostDecisionForm from '@/components/posts/PostDecisionForm';
import { postTone } from '@/hooks/posts/usePostQueue';
import type { PostReviewView } from '@/hooks/posts/usePostReview';

type Props = { view: PostReviewView };

export default function PostReviewBody({ view }: Props) {
  const t = view.labels.t;
  const post = view.post;
  if (view.loading && !post) return <div className="space-y-2"><Skeleton shape="line" /><Skeleton shape="block" /></div>;
  if (!post) return view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null;
  const facts = [
    [t('owner'), post.owner.displayName],
    [t('property'), view.labels.propertyName(post)],
    [t('kind'), view.labels.kind(post.offerKind)],
    [t('price'), `${formatCdf(post.price, view.labels.language, 0)}${post.pricePeriod === 'MONTH' ? ` ${t('perMonth')}` : ''}`],
    [t('location'), post.neighborhood],
  ].filter(([, value]) => value);
  return (
    <div className="flex flex-col gap-4">
      <StatusDot tone={postTone(post.status)} label={view.labels.status(post.status)} />
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-label text-muted-foreground">{label}</dt>
            <dd className="truncate text-body text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-1">
        <p className={cn(textTones.identity, 'text-body font-semibold')}>{t('description')}</p>
        <p className={cn(textTones.identity, 'whitespace-pre-line text-body')}>{view.labels.language === 'fr' ? post.descriptionFr || post.descriptionEn : post.descriptionEn || post.descriptionFr}</p>
      </div>
      <div className="flex flex-col gap-2">
        <p className={cn(textTones.identity, 'text-body font-semibold')}>{t('photos')}</p>
        {post.photos.length === 0 ? <p className="text-label text-muted-foreground">{t('noPhotos')}</p> : null}
        <ul className="grid grid-cols-2 gap-2">
          {post.photos.map((photo) => (
            <li key={photo.id}><img src={photo.url} alt={photo.altEn || photo.altFr} className="h-28 w-full rounded-md object-cover" /></li>
          ))}
        </ul>
      </div>
      <PostDecisionForm view={view} />
    </div>
  );
}
