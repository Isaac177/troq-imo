import { Button, Select } from '@mungini/ui-web';
import ListingFormFields from '@/components/posts/ListingFormFields';
import PostQuotaLine from '@/components/posts/PostQuotaLine';
import type { PostCreatePageView } from '@/hooks/posts/usePostCreatePage';

type Props = { page: PostCreatePageView };

export default function PostCreateForm({ page }: Props) {
  const t = page.labels.translate;
  return (
    <div className="flex flex-col gap-4">
      {page.error ? <p role="alert" className="text-label text-destructive">{page.error}</p> : null}
      {page.owners.length > 1 && !page.lockedOwner ? (
        <div className="flex flex-col gap-1 text-label text-muted-foreground sm:max-w-sm">
          {t('owner')}
          <Select options={page.owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName }))} value={page.ownerId} onValueChange={page.setOwnerId} ariaLabel={t('owner')} />
        </div>
      ) : null}
      <ListingFormFields view={page.form} disabled={page.busy} />
      <PostQuotaLine ownerId={page.ownerId} />
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" disabled={page.busy} onClick={page.cancel}>{t('close')}</Button>
        <Button variant="primary" loading={page.busy} disabled={!page.form.ready} onClick={() => void page.submit()}>{t('create')}</Button>
      </div>
    </div>
  );
}
