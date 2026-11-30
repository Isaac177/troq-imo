import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Num, Skeleton, StatusDot } from '@mungini/ui-web';
import PostDecisionForm from '@/components/posts/PostDecisionForm';
import PostRevisionDiff from '@/components/posts/PostRevisionDiff';
import { postTone } from '@/hooks/posts/usePostQueue';
import type { PostReviewView } from '@/hooks/posts/usePostReview';

type Props = { view: PostReviewView };

export default function PostReviewBody({ view }: Props) {
  const t = view.labels.t;
  const post = view.post;
  if (view.loading && !post) return <div className="space-y-2"><Skeleton shape="line" /><Skeleton shape="block" /></div>;
  if (!post) return view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null;
  const detail = post as typeof post & { furnishedState?: string | null; parkingSpaces?: number | null; availableFrom?: string | null; houseRulesEn?: string; houseRulesFr?: string; petsPolicy?: string | null; smokingPolicy?: string | null };
  const facts = [
    [t('owner'), post.owner.displayName],
    [t('property'), view.labels.propertyName(post)],
    [t('kind'), view.labels.kind(post.offerKind)],
    [t('price'), view.labels.price(post)],
    [t('location'), post.neighborhood],
    [t('area'), post.effectiveAreaSqm],
    [t('plotArea'), post.effectivePlotAreaSqm],
    [t('bedrooms'), post.effectiveBedrooms],
    [t('bathrooms'), post.effectiveBathrooms],
    [t('furnished'), detail.furnishedState],
    [t('parking'), detail.parkingSpaces],
    [t('availableFrom'), detail.availableFrom ? detail.availableFrom.split('-').reverse().join('/') : null],
    [t('houseRules'), post.houseRulesEn || post.houseRulesFr],
  ].filter(([, value]) => value);
  return (
    <div className="flex flex-col gap-4">
      <StatusDot tone={postTone(post.status)} label={view.labels.status(post.status)} />
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-label text-muted-foreground">{label}</dt>
            <dd className="truncate text-body text-foreground">{typeof value === 'number' ? <Num value={value} /> : value}</dd>
          </div>
        ))}
      </dl>
      {view.isRevision ? <p className="text-label font-medium text-tone-attention">{t('revisionOfLive')}</p> : null}
      {view.isRevision ? <PostRevisionDiff view={view} /> : null}
      {view.isRevision && view.revision && view.revision.photos.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-body font-semibold text-foreground">{t('compareProposed')}: {t('photos')}</p>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {view.revision.photos.map((photo: { id: string; url?: string | null; altEn: string; altFr: string }) => (
              <li key={photo.id}><img src={photo.url ?? ''} alt={photo.altEn || photo.altFr} className="h-24 w-full rounded-md object-cover" /></li>
            ))}
          </ul>
        </div>
      ) : null}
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
