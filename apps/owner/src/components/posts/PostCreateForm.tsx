import { Button, Select } from '@mungini/ui-web';
import AmenityPicker from '@/components/properties/AmenityPicker';
import PropertyFormNav from '@/components/properties/PropertyFormNav';
import PhotoManager from '@/components/media/PhotoManager';
import AiFieldHint from '@/components/properties/AiFieldHint';
import PostFields from '@/components/posts/PostFields';
import PostKindSection from '@/components/posts/PostKindSection';
import PostPropertySection from '@/components/posts/PostPropertySection';
import PostQuotaLine from '@/components/posts/PostQuotaLine';
import PostRulesSection from '@/components/posts/PostRulesSection';
import PostScopeSwitch from '@/components/posts/PostScopeSwitch';
import PostWritingSection from '@/components/posts/PostWritingSection';
import PostStandaloneSection from '@/components/posts/PostStandaloneSection';
import { usePostLocationLabels } from '@/hooks/posts/usePostLocationLabels';
import type { usePostCreatePage } from '@/hooks/posts/usePostCreatePage';

type Props = { page: ReturnType<typeof usePostCreatePage> };

export default function PostCreateForm({ page }: Props) {
  const view = page.create;
  const t = view.labels.translate;
  const e = view.editor;
  const locationLabels = usePostLocationLabels();
  const standalone = view.scope === 'standalone';
  const fieldLabels = {
    titleEn: t('titleEn'), titleFr: t('titleFr'), descriptionEn: t('descriptionEn'), descriptionFr: t('descriptionFr'),
    priceField: t('priceField'), priceOnRequest: t('priceOnRequest'), area: t('area'), plotArea: t('plotArea'), bedrooms: t('bedrooms'),
    bathrooms: t('bathrooms'), rooms: t('rooms'), documentType: t('documentType'),
  };
  const propertyLabels = {
    property: t('property'), propertyPlaceholder: t('propertyPlaceholder'), propertySearch: t('propertySearch'),
    propertyEmpty: t('propertyEmpty'), addProperty: t('addProperty'), inheritedNote: e('inheritedNote'),
  };
  const sections = [
    { key: 'photos', label: t('sectionPhotos') },
    { key: 'scope', label: e('sectionScope') },
    ...(standalone ? [{ key: 'amenities', label: t('sectionAmenities') }, { key: 'rules', label: e('sectionRules') }] : []),
    { key: 'kind', label: e('sectionKind') },
    { key: 'content', label: e('sectionContent') },
    { key: 'writing', label: e('sectionWriting') },
  ];
  return (
    <div className="flex flex-col gap-4">
      {view.draft.restored ? <p className="text-label text-muted-foreground">{e('draftRestored')}</p> : null}
      {view.draft.state !== 'idle' ? (
        <p role="status" className={view.draft.state === 'failed' ? 'text-label text-destructive' : 'text-label text-muted-foreground'}>
          {view.draft.state === 'saving' ? e('draftSaving') : view.draft.state === 'saved' ? e('draftSaved') : e('draftFailed')}
        </p>
      ) : null}
      {view.error || view.assistMessage ? <p role="alert" className="text-label text-destructive">{view.error ?? view.assistMessage}</p> : null}
      {page.owners.length > 1 && !page.lockedOwner ? (
        <div className="flex flex-col gap-1 text-label text-muted-foreground sm:max-w-sm">
          {t('owner')}
          <Select options={page.owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName }))} value={page.ownerId} onValueChange={page.setOwnerId} ariaLabel={t('owner')} />
        </div>
      ) : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[180px_minmax(0,1fr)]">
        <div className="lg:pt-1"><PropertyFormNav sections={sections} /></div>
        <div className="flex min-w-0 flex-col gap-6">
          <section id="section-photos" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{t('sectionPhotos')}</h2>
            {view.photosHint ? <AiFieldHint text={view.photosHint.text} busy={view.photosHint.busy} onClick={view.photosHint.onClick} /> : null}
            <PhotoManager view={view.photos} disabled={view.busy} reuse={view.propertyId ? { propertyId: view.propertyId, attach: view.photosView.attachReuse, onAttached: view.photosView.refresh } : undefined} />
          </section>
          <section id="section-scope" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{e('sectionScope')}</h2>
            {view.scopeLocked ? null : <PostScopeSwitch value={view.scope} onChange={view.setScope} labels={{ aria: e('scopeAria'), property: e('scopeProperty'), standalone: e('scopeStandalone') }} />}
            {standalone
              ? <PostStandaloneSection view={view.standalone} city={view.city ?? ''} labels={locationLabels} hint={e('standaloneHint')} />
              : <PostPropertySection view={view} locked={view.scopeLocked} labels={propertyLabels} summary={view.propertySummary} />}
          </section>
          {standalone ? (
            <section id="section-amenities" className="flex scroll-mt-20 flex-col gap-3">
              <h2 className="text-body font-semibold">{t('sectionAmenities')}</h2>
              <AmenityPicker view={view.standalone.amenities} value={view.standalone.profile.values.amenities} />
            </section>
          ) : null}
          {standalone ? (
            <section id="section-rules" className="flex scroll-mt-20 flex-col gap-3">
              <h2 className="text-body font-semibold">{e('sectionRules')}</h2>
              <PostRulesSection view={view.standalone} labels={locationLabels} />
            </section>
          ) : null}
          <section id="section-kind" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{e('sectionKind')}</h2>
            <PostKindSection view={view} />
          </section>
          <section id="section-content" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{e('sectionContent')}</h2>
            <PostFields fields={view.fields} visible={view.visible} labels={fieldLabels} documentOptions={view.documentOptions} documentPlaceholder={view.documentPlaceholder} inherited={view.inherited} hints={view.hints} />
          </section>
          <section id="section-writing" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{e('sectionWriting')}</h2>
            <PostWritingSection
              fields={view.fields}
              labels={{ descriptionEn: t('descriptionEn'), descriptionFr: t('descriptionFr') }}
              hints={{ en: view.hints.descriptionEn, fr: view.hints.descriptionFr }}
              description={view.descriptionRefine}
              refineLabels={view.refineLabels}
              disabled={view.busy}
              rules={standalone ? { labelEn: locationLabels.houseRulesEn, labelFr: locationLabels.houseRulesFr, en: view.standalone.profile.values.houseRulesEn, fr: view.standalone.profile.values.houseRulesFr, setEn: view.standalone.profile.set('houseRulesEn'), setFr: view.standalone.profile.set('houseRulesFr'), hintEn: view.ruleHints.en, hintFr: view.ruleHints.fr, refine: view.rulesRefine } : undefined}
            />
          </section>
          <PostQuotaLine ownerId={page.ownerId} />
          <div className="flex flex-wrap justify-end gap-2">
            {view.draft.draftId ? <Button variant="ghostDanger" disabled={view.busy} onClick={() => void view.discard()}>{e('discardDraft')}</Button> : null}
            <Button variant="outline" disabled={view.busy} onClick={page.cancel}>{t('close')}</Button>
            <Button variant="primary" loading={view.busy} disabled={!view.ready} onClick={() => void view.submit()}>{t('create')}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
