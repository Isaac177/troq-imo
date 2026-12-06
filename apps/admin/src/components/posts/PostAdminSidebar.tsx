import { Flag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Num } from '@mungini/ui-web';
import PostDecisionForm from '@/components/posts/PostDecisionForm';
import type { PostDetailPageView } from '@/hooks/posts/usePostDetailPage';
import NameCell from '@/components/table/NameCell';

type Props = { page: PostDetailPageView };

export default function PostAdminSidebar({ page }: Props) {
  const { review, t } = page;
  const post = review.post;
  if (!post) return null;
  return (
    <aside className="flex flex-col gap-4 divide-y divide-border">
      <PostDecisionForm view={review} />
      <div className="flex flex-col gap-2 pt-4">
        <p className="text-body font-semibold text-foreground">{t('ownerSection')}</p>
        <NameCell name={post.owner.displayName} ownerId={post.owner.id} className="text-body font-normal text-foreground" />
        <p className="text-label text-muted-foreground">{post.owner.city} - {post.owner.status}</p>
        <Button asChild variant="outline" size="sm" className="self-start"><Link to={page.ownersHref}>{t('openOwners')}</Link></Button>
      </div>
      <dl className="flex flex-col gap-2 pt-4">
        <p className="text-body font-semibold text-foreground">{t('lifecycle')}</p>
        {page.lifecycle.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-3">
            <dt className="text-label text-muted-foreground">{label}</dt>
            <dd className="text-body tabular-nums text-foreground">{value}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-label text-muted-foreground">{t('contacts')}</dt>
          <dd className="text-body tabular-nums text-foreground"><Num value={post.contactCount} /></dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-label text-muted-foreground">{t('photos')}</dt>
          <dd className="text-body tabular-nums text-foreground"><Num value={post.photoCount} /></dd>
        </div>
      </dl>
      {post.moderationReasonCode || post.moderationGuidance ? (
        <div className="flex flex-col gap-1 pt-4">
          <p className="text-body font-semibold text-foreground">{t('lastDecision')}</p>
          {page.moderationReason ? <p className="text-label text-muted-foreground">{t('reason')}: {page.moderationReason}</p> : null}
          {post.moderationGuidance ? <p className="whitespace-pre-line text-body text-foreground">{post.moderationGuidance}</p> : null}
        </div>
      ) : null}
      {page.conflictHref ? (
        <div className="flex flex-col gap-1 pt-4">
          <p className="text-label text-tone-attention">{t('conflictNotice')}</p>
          <Button asChild variant="link" size="sm" className="self-start"><Link to={page.conflictHref}>{t('openConflict')}</Link></Button>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2 pt-4">
        {page.propertyHref ? <Button asChild variant="outline" size="sm"><Link to={page.propertyHref}>{t('openProperty')}</Link></Button> : null}
        <Button asChild variant="outline" size="sm"><Link to={page.reportsHref}><Flag aria-hidden="true" />{t('reportsTitle')}</Link></Button>
      </div>
    </aside>
  );
}
