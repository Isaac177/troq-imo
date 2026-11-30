import { Button, ConfirmDialog } from '@mungini/ui-web';
import PhotoManager from '@/components/media/PhotoManager';
import PostFields from '@/components/posts/PostFields';
import { usePostEditForm } from '@/hooks/posts/usePostEditForm';
import type { PostRecordView } from '@/hooks/posts/usePostRecord';
import type { Post } from '@/types/posts/posts';

type Props = { post: Post; record: PostRecordView };

export default function PostEditForm({ post, record }: Props) {
  const view = usePostEditForm({ post, onChanged: record.refresh });
  const t = view.labels.translate;
  const fieldLabels = {
    titleEn: t('titleEn'), titleFr: t('titleFr'), descriptionEn: t('descriptionEn'), descriptionFr: t('descriptionFr'),
    priceField: t('priceField'), priceOnRequest: t('priceOnRequest'), area: t('area'), plotArea: t('plotArea'), bedrooms: t('bedrooms'),
    bathrooms: t('bathrooms'), rooms: t('rooms'), documentType: t('documentType'),
  };
  return (
    <div className="flex flex-col gap-4">
      {view.isLive ? (
        <div className="rounded-lg bg-muted px-3 py-2">
          <p className="text-body font-medium text-foreground">{t('revisionModeTitle')}</p>
          <p className="text-label text-muted-foreground">{t('revisionModeBody')}</p>
          {view.revision?.submittedAt ? <p className="mt-1 text-label text-tone-attention">{t('revisionPending')}</p> : null}
          {view.revision?.decisionGuidance ? <p role="status" className="mt-1 text-label text-tone-problem">{view.revision.decisionGuidance}</p> : null}
        </div>
      ) : null}
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
      {!view.editable ? <p className="text-label text-muted-foreground">{t('notEditable')}</p> : null}
      <PostFields fields={view.fields} visible={view.visible} labels={fieldLabels} disabled={!view.editable || view.busy || view.loading} badges={view.badges} documentOptions={view.documentOptions} documentPlaceholder={view.documentPlaceholder} />
      {view.isLive ? (
        <div className="border-t border-border pt-3">
          <p className="text-body font-semibold text-foreground">{t('photos')}</p>
          <div className="mt-2">
            <PhotoManager view={view.photos} disabled={view.busy || view.loading} reuse={post.propertyId ? { propertyId: post.propertyId, attach: view.attachReuse, onAttached: view.refresh } : undefined} />
          </div>
        </div>
      ) : null}
      {view.editable ? (
        <div className="flex flex-wrap justify-end gap-2">
          {view.isLive ? <Button variant="outlineDanger" size="sm" disabled={view.busy || !view.revision} onClick={() => view.setConfirmCancel(true)}>{t('cancelRevision')}</Button> : null}
          <Button variant="primary" size="sm" loading={view.busy} disabled={!view.dirty || view.loading} onClick={() => void view.save()}>{view.isLive ? t('submitRevision') : t('save')}</Button>
        </div>
      ) : null}
      <ConfirmDialog
        open={view.confirmCancel}
        onOpenChange={view.setConfirmCancel}
        title={t('cancelRevisionConfirmTitle')}
        description={t('cancelRevisionConfirmBody')}
        confirmLabel={t('cancelRevision')}
        cancelLabel={t('close')}
        destructive
        loading={view.busy}
        onConfirm={() => void view.cancel()}
      />
    </div>
  );
}
