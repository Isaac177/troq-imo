import { Button, StatusDot } from '@mungini/ui-web';
import PostActions from '@/components/posts/PostActions';
import PostFields from '@/components/posts/PostFields';
import PostPhotos from '@/components/posts/PostPhotos';
import PostThreads from '@/components/posts/PostThreads';
import { usePostEditor } from '@/hooks/posts/usePostEditor';
import type { Post } from '@/types/posts/posts';

export default function PostDrawerBody({ post, onChanged }: { post: Post; onChanged: () => Promise<void> }) {
  const view = usePostEditor({ post, onChanged });
  const t = view.labels.translate;
  const fieldLabels = {
    titleEn: t('titleEn'), titleFr: t('titleFr'), descriptionEn: t('descriptionEn'), descriptionFr: t('descriptionFr'),
    priceField: t('priceField'), area: t('area'), plotArea: t('plotArea'), bedrooms: t('bedrooms'),
    bathrooms: t('bathrooms'), rooms: t('rooms'), documentType: t('documentType'),
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <StatusDot tone={view.statusTone} label={view.statusLabel} />
        <span className="text-label text-muted-foreground">{view.kindLabel}</span>
      </div>
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
      {view.guidance || view.reason ? (
        <div className="rounded-lg bg-muted px-3 py-2">
          <p className="text-body font-medium text-foreground">{t('moderationTitle')}</p>
          {view.reason ? <p className="text-label text-muted-foreground">{t('reason')}: {view.reason}</p> : null}
          {view.guidance ? <p className="text-label text-muted-foreground">{view.guidance}</p> : null}
        </div>
      ) : null}
      <PostActions view={view} />
      <PostFields fields={view.fields} visible={view.visible} labels={fieldLabels} disabled={!view.editable || view.busy} />
      {view.editable ? (
        <div className="flex justify-end">
          <Button variant="primary" size="sm" loading={view.busy} disabled={!view.dirty} onClick={() => void view.save()}>{t('save')}</Button>
        </div>
      ) : null}
      <PostPhotos post={post} onChanged={onChanged} />
      <PostThreads post={post} />
    </div>
  );
}
