import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, RecordNumber, Section, StatusDot } from '@mungini/ui-web';
import PostAdminSidebar from '@/components/posts/PostAdminSidebar';
import PostTabs from '@/components/entityTabs/PostTabs';
import MoveToTrash from '@/components/trash/MoveToTrash';
import PostReviewBody from '@/components/posts/PostReviewBody';
import { usePostDetailPage } from '@/hooks/posts/usePostDetailPage';
import { postTone } from '@/hooks/posts/usePostQueue';

export default function PostDetailView() {
  const page = usePostDetailPage();
  const { review, t } = page;
  const post = review.post;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to="/posts"><ArrowLeft aria-hidden="true" />{t('backToPosts')}</Link></Button>
      <Section
        title={page.title || t('title')}
        description={post ? review.labels.kind(post.listingType) : undefined}
        actions={post ? <div className="flex flex-wrap items-center gap-2"><RecordNumber value={post.recordNumber} /><StatusDot tone={postTone(post.status)} label={review.labels.status(post.status)} /><MoveToTrash kind="post" id={post.id} name={page.title} backTo="/posts" /></div> : undefined}
      >
        {review.notice ? <p role="status" className="text-label text-muted-foreground">{review.notice}</p> : null}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2"><PostReviewBody view={review} /></div>
          <PostAdminSidebar page={page} />
        </div>
        {post ? <PostTabs postId={post.id} /> : null}
      </Section>
    </div>
  );
}
