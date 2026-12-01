import { Eye, Pencil, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, RecordNumber, StatusDot } from '@mungini/ui-web';
import EvidenceList from '@/components/assistant/EvidenceList';
import PostActions from '@/components/posts/PostActions';
import PostContent from '@/components/posts/PostContent';
import PostFacts from '@/components/posts/PostFacts';
import PostPhotos from '@/components/posts/PostPhotos';
import PostThreads from '@/components/posts/PostThreads';
import RevisionBanner from '@/components/posts/RevisionBanner';
import { usePostContent } from '@/hooks/posts/usePostContent';
import { usePostEditor } from '@/hooks/posts/usePostEditor';
import { useRevisionCompare } from '@/hooks/posts/useRevisionCompare';
import type { PostRecordView } from '@/hooks/posts/usePostRecord';
import type { Post } from '@/types/posts/posts';

type Props = { post: Post; record: PostRecordView };

export default function PostDetailBody({ post, record }: Props) {
  const view = usePostEditor({ post, onChanged: record.refresh });
  const revision = useRevisionCompare(post, record.refresh);
  const content = usePostContent(post);
  const t = view.labels.translate;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <RecordNumber value={post.recordNumber} />
          <StatusDot tone={view.statusTone} label={view.statusLabel} />
          <span className="text-label text-muted-foreground">{view.kindLabel}</span>
          {record.propertyHref ? <Button asChild variant="link" size="sm"><Link to={record.propertyHref}>{record.labels.propertyName(post)}</Link></Button> : <span className="text-label text-foreground">{record.labels.propertyName(post)}</span>}
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm"><Link to={record.assistantHref} aria-label={t('askAi')} title={t('askAi')}><Sparkles aria-hidden="true" /><span className="hidden sm:inline">{t('askAi')}</span></Link></Button>
          {view.editable ? <Button asChild variant="outline" size="sm"><Link to={record.editHref} aria-label={t('edit')} title={t('edit')}><Pencil aria-hidden="true" /><span className="hidden sm:inline">{t('edit')}</span></Link></Button> : null}
          <Button asChild variant="outline" size="sm"><Link to={record.previewHref} aria-label={t('preview')} title={t('preview')}><Eye aria-hidden="true" /><span className="hidden sm:inline">{t('preview')}</span></Link></Button>
        </div>
      </div>
      {view.conflict ? (
        <p role="alert" className="text-label text-tone-problem">
          {t('kindBlocked').replace('{{kind}}', view.labels.kind(view.conflict.kind)).replace('{{status}}', view.labels.status(view.conflict.status)).replace('{{requested}}', view.kindLabel)}{' '}
          <Link className="underline" to={`/posts/${encodeURIComponent(view.conflict.id)}`}>{t('openBlockingPost')}</Link>
        </p>
      ) : null}
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
      {view.guidance || view.reason ? (
        <div className="rounded-lg bg-muted px-3 py-2">
          <p className="text-body font-medium text-foreground">{t('moderationTitle')}</p>
          {view.reason ? <p className="text-label text-muted-foreground">{t('reason')}: {view.reason}</p> : null}
          {view.guidance ? <p className="text-label text-muted-foreground">{view.guidance}</p> : null}
        </div>
      ) : null}
      <RevisionBanner view={revision} />
      {revision.rejected ? (
        <div className="rounded-lg bg-muted px-3 py-2">
          <p className="text-body font-medium text-tone-problem">{revision.labels.rejectedTitle}</p>
          {revision.rejected.reason ? <p className="text-label text-muted-foreground">{revision.labels.feedback}: {revision.labels.reason?.(revision.rejected.reason) ?? revision.rejected.reason}</p> : null}
          {revision.rejected.guidance ? <p className="text-label text-muted-foreground">{revision.rejected.guidance}</p> : null}
          <Button asChild variant="outline" size="sm" className="mt-2"><Link to={record.editHref}>{revision.labels.editAgain}</Link></Button>
        </div>
      ) : null}
      <PostContent view={content} />
      <PostFacts view={content} />
      <PostActions view={view} ownerId={post.ownerId} />
      <EvidenceList recordType="offer" recordId={post.id} onChanged={record.refresh} />
      <PostPhotos post={post} onChanged={record.refresh} />
      <PostThreads post={post} />
    </div>
  );
}
