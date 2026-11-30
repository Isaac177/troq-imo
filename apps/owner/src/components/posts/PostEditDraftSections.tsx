import { Select } from '@mungini/ui-web';
import AmenityPicker from '@/components/properties/AmenityPicker';
import PostFields from '@/components/posts/PostFields';
import PostPhotos from '@/components/posts/PostPhotos';
import PostRulesSection from '@/components/posts/PostRulesSection';
import PostStandaloneSection from '@/components/posts/PostStandaloneSection';
import PostWritingSection from '@/components/posts/PostWritingSection';
import { usePostLocationLabels } from '@/hooks/posts/usePostLocationLabels';
import type { PostEditFormView } from '@/hooks/posts/usePostEditForm';
import type { Post } from '@/types/posts/posts';

type Props = { post: Post; view: PostEditFormView; onChanged: () => Promise<void>; fieldLabels: Record<string, string> };

export default function PostEditDraftSections({ post, view, onChanged, fieldLabels }: Props) {
  const s = view.sections;
  const locationLabels = usePostLocationLabels();
  const standalone = s.standalone;
  const disabled = !view.editable || view.busy || view.loading;
  const t = view.labels.translate;
  return (
    <div className="flex flex-col gap-6">
      {view.isLive ? null : (
        <section className="flex flex-col gap-3">
          <h2 className="text-body font-semibold">{t('photos')}</h2>
          <PostPhotos post={post} onChanged={onChanged} />
        </section>
      )}
      <section className="flex flex-col gap-3">
        <h2 className="text-body font-semibold">{s.editor('sectionScope')}</h2>
        {s.isStandalone
          ? <PostStandaloneSection view={standalone} city={post.city} labels={locationLabels} hint={s.editor('standaloneHint')} />
          : (
            <div className="flex flex-col gap-1 text-label text-muted-foreground">
              {t('property')}
              <p className="text-body text-foreground">{s.propertyName}</p>
              <p className="text-label text-muted-foreground">{s.editor('inheritedNote')}</p>
            </div>
          )}
      </section>
      {s.isStandalone ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-body font-semibold">{t('sectionAmenities')}</h2>
          <AmenityPicker view={standalone.amenities} value={standalone.profile.values.amenities} />
        </section>
      ) : null}
      {s.isStandalone ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-body font-semibold">{s.editor('sectionRules')}</h2>
          <PostRulesSection view={standalone} labels={locationLabels} />
        </section>
      ) : null}
      <section className="flex flex-col gap-3">
        <h2 className="text-body font-semibold">{s.editor('sectionKind')}</h2>
        <div className="flex flex-col gap-1 text-label text-muted-foreground sm:max-w-sm">
          {t('offerKind')}
          <Select options={s.kindOptions} value={s.offerKind} onValueChange={s.setOfferKind} placeholder={t('offerKindPlaceholder')} ariaLabel={t('offerKind')} disabled={disabled} />
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-body font-semibold">{s.editor('sectionContent')}</h2>
        <PostFields fields={view.fields} visible={s.visible} labels={fieldLabels} disabled={disabled} badges={view.badges} documentOptions={s.documentOptions} documentPlaceholder={s.documentPlaceholder} inherited={s.inherited} hints={s.hints} />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-body font-semibold">{s.editor('sectionWriting')}</h2>
        <PostWritingSection
          fields={view.fields}
          labels={{ descriptionEn: t('descriptionEn'), descriptionFr: t('descriptionFr') }}
          hints={{ en: s.hints.descriptionEn, fr: s.hints.descriptionFr }}
          description={s.descriptionRefine}
          refineLabels={s.refineLabels}
          disabled={disabled}
          rules={s.isStandalone ? { labelEn: locationLabels.houseRulesEn, labelFr: locationLabels.houseRulesFr, en: standalone.profile.values.houseRulesEn, fr: standalone.profile.values.houseRulesFr, setEn: standalone.profile.set('houseRulesEn'), setFr: standalone.profile.set('houseRulesFr'), hintEn: s.ruleHints.en, hintFr: s.ruleHints.fr, refine: s.rulesRefine } : undefined}
        />
      </section>
      {s.assistMessage ? <p role="alert" className="text-label text-destructive">{s.assistMessage}</p> : null}
    </div>
  );
}
