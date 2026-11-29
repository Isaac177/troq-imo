import { Button } from '@mungini/ui-web';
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
    priceField: t('priceField'), area: t('area'), plotArea: t('plotArea'), bedrooms: t('bedrooms'),
    bathrooms: t('bathrooms'), rooms: t('rooms'), documentType: t('documentType'),
  };
  return (
    <div className="flex flex-col gap-4">
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
      {!view.editable ? <p className="text-label text-muted-foreground">{t('notEditable')}</p> : null}
      <PostFields fields={view.fields} visible={view.visible} labels={fieldLabels} disabled={!view.editable || view.busy} badges={view.badges} />
      {view.editable ? (
        <div className="flex justify-end">
          <Button variant="primary" size="sm" loading={view.busy} disabled={!view.dirty} onClick={() => void view.save()}>{t('save')}</Button>
        </div>
      ) : null}
    </div>
  );
}
