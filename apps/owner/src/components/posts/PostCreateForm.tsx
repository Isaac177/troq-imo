import { Link } from 'react-router-dom';
import { Button, SearchableSelect, Select } from '@mungini/ui-web';
import PhotoManager from '@/components/media/PhotoManager';
import PostFields from '@/components/posts/PostFields';
import type { usePostCreatePage } from '@/hooks/posts/usePostCreatePage';

type Props = { page: ReturnType<typeof usePostCreatePage> };

export default function PostCreateForm({ page }: Props) {
  const view = page.create;
  const t = view.labels.translate;
  const fieldLabels = {
    titleEn: t('titleEn'), titleFr: t('titleFr'), descriptionEn: t('descriptionEn'), descriptionFr: t('descriptionFr'),
    priceField: t('priceField'), priceOnRequest: t('priceOnRequest'), area: t('area'), plotArea: t('plotArea'), bedrooms: t('bedrooms'),
    bathrooms: t('bathrooms'), rooms: t('rooms'), documentType: t('documentType'),
  };
  return (
    <div className="flex flex-col gap-3">
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      {page.owners.length > 1 && !page.lockedOwner ? (
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('owner')}
          <Select options={page.owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName }))} value={page.ownerId} onValueChange={page.setOwnerId} ariaLabel={t('owner')} />
        </div>
      ) : null}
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
        <Button asChild variant="link" size="sm"><Link to="/properties/new">{t('addProperty')}</Link></Button>
      </div>
      <div className="flex flex-col gap-1 text-label text-muted-foreground">
        {t('offerKind')}
        <Select options={view.kindOptions} value={view.offerKind} onValueChange={view.setOfferKind} placeholder={t('offerKindPlaceholder')} ariaLabel={t('offerKind')} disabled={!view.hasProperty} />
        {view.blockedKinds.map((blocked) => (
          <p key={blocked.offerKind} className="text-label text-tone-problem">
            {t('kindBlocked').replace('{{kind}}', view.labels.kind(blocked.blockingOfferKind ?? '')).replace('{{status}}', view.labels.status(blocked.blockingOfferStatus ?? '')).replace('{{requested}}', view.labels.kind(blocked.offerKind))}{' '}
            {blocked.blockingOfferId ? <Link className="underline" to={`/posts/${encodeURIComponent(blocked.blockingOfferId)}`}>{t('openBlockingPost')}</Link> : null}
          </p>
        ))}
      </div>
      {view.offerKind ? <PostFields fields={view.fields} visible={view.visible} labels={fieldLabels} /> : null}
      {view.offerKind ? <PhotoManager view={view.photos} disabled={view.busy} /> : null}
      <div className="flex justify-end gap-2">
        <Button variant="outline" disabled={view.busy} onClick={page.cancel}>{t('close')}</Button>
        <Button variant="primary" loading={view.busy} disabled={!view.ready} onClick={() => void view.submit()}>{t('create')}</Button>
      </div>
    </div>
  );
}
