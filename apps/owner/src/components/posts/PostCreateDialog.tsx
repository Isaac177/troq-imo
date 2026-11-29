import { Link } from 'react-router-dom';
import { Button, Dialog, SearchableSelect, Select } from '@mungini/ui-web';
import PostFields from '@/components/posts/PostFields';
import { usePostCreate } from '@/hooks/posts/usePostCreate';
import type { Post } from '@/types/posts/posts';

type Props = { open: boolean; onOpenChange: (open: boolean) => void; ownerId: string; onCreated: (post: Post) => void };

export default function PostCreateDialog({ open, onOpenChange, ownerId, onCreated }: Props) {
  const view = usePostCreate({ open, ownerId, onCreated });
  const t = view.labels.translate;
  const fieldLabels = {
    titleEn: t('titleEn'), titleFr: t('titleFr'), descriptionEn: t('descriptionEn'), descriptionFr: t('descriptionFr'),
    priceField: t('priceField'), area: t('area'), plotArea: t('plotArea'), bedrooms: t('bedrooms'),
    bathrooms: t('bathrooms'), rooms: t('rooms'), documentType: t('documentType'),
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('createTitle')}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={() => onOpenChange(false)}>{t('close')}</Button>
          <Button variant="primary" loading={view.busy} disabled={!view.ready} onClick={() => void view.submit()}>{t('create')}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('property')}
          <SearchableSelect
            options={view.propertyOptions}
            value={view.propertyId}
            onValueChange={view.choose}
            placeholder={t('propertyPlaceholder')}
            searchPlaceholder={t('propertySearch')}
            emptyLabel={t('propertyEmpty')}
            search={view.search}
            onSearchChange={view.setSearch}
            ariaLabel={t('property')}
          />
          <Button asChild variant="link" size="sm"><Link to="/properties">{t('addProperty')}</Link></Button>
        </div>
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('offerKind')}
          <Select options={view.kindOptions} value={view.offerKind} onValueChange={view.setOfferKind} placeholder={t('offerKindPlaceholder')} ariaLabel={t('offerKind')} disabled={!view.hasProperty} />
        </div>
        {view.offerKind ? <PostFields fields={view.fields} visible={view.visible} labels={fieldLabels} /> : null}
      </div>
    </Dialog>
  );
}
