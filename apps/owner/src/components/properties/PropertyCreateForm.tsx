import { Button, Input, Num, Select } from '@mungini/ui-web';
import AmenityPicker from '@/components/properties/AmenityPicker';
import PropertyCompletenessCard from '@/components/properties/PropertyCompletenessCard';
import PropertyContactSection from '@/components/properties/PropertyContactSection';
import PropertyCreateDescriptions from '@/components/properties/PropertyCreateDescriptions';
import PropertyCreateField from '@/components/properties/PropertyCreateField';
import PropertyCreatePhotos from '@/components/properties/PropertyCreatePhotos';
import PropertyFormNav from '@/components/properties/PropertyFormNav';
import PropertyLocationSection from '@/components/properties/PropertyLocationSection';
import PropertyTypeFields from '@/components/properties/PropertyTypeFields';
import type { PropertyCreateView } from '@/hooks/properties/usePropertyCreate';

type Props = { view: PropertyCreateView };

export default function PropertyCreateForm({ view }: Props) {
  const labels = view.labels;
  const sections = [
    { key: 'photos', label: labels.sectionPhotos },
    { key: 'facts', label: labels.sectionType },
    { key: 'location', label: labels.sectionLocation },
    { key: 'amenities', label: labels.sectionAmenities },
    { key: 'descriptions', label: labels.sectionDescriptions },
    { key: 'contact', label: labels.sectionContact },
  ];
  return (
    <div className="flex flex-col gap-4">
      {view.draftNotice ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-card bg-muted px-3 py-2">
          <p className="text-label text-muted-foreground">{labels.draftRestored}</p>
          <Button type="button" variant="ghostDanger" size="sm" onClick={view.discardDraft}>{labels.discardDraft}</Button>
        </div>
      ) : null}
      {view.draftState !== 'idle' ? (
        <p role="status" className={view.draftState === 'failed' ? 'text-label text-destructive' : 'text-label text-muted-foreground'}>
          {view.draftState === 'saving' ? labels.draftSaving : view.draftState === 'saved' ? labels.draftSaved : labels.draftFailed}
        </p>
      ) : null}
      {view.assist.message ? <p role="alert" className="text-label text-destructive">{view.assist.message}</p> : null}
      {view.formError ? <p role="alert" className="text-body text-destructive">{view.formError}</p> : null}
      <p className="text-label text-muted-foreground">{labels.requiredNote}</p>
      {view.owners.length > 1 ? (
        <PropertyCreateField label={labels.owner} className="sm:max-w-sm">
          <Select options={view.owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName }))} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={labels.owner} disabled={Boolean(view.draftId)} />
        </PropertyCreateField>
      ) : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[180px_minmax(0,1fr)]">
        <div className="lg:pt-1"><PropertyFormNav sections={sections} /></div>
        <div className="flex min-w-0 flex-col gap-6">
          <section id="section-photos" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{labels.sectionPhotos}</h2>
            <PropertyCreatePhotos view={view} />
          </section>
          <section id="section-facts" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{labels.sectionType}</h2>
            <PropertyTypeFields view={view.typeFields} attempted={view.attempted} typeMessage={labels.typeRequired} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <PropertyCreateField label={labels.nameEn} required error={view.attempted && view.problems.nameEn ? labels.required : null} hint={view.assist.hintFor('nameEn')}>
                <Input value={view.nameEn} onChange={(event) => view.setNameEn(event.target.value)} aria-label={labels.nameEn} invalid={view.attempted && view.problems.nameEn} />
              </PropertyCreateField>
              <PropertyCreateField label={labels.nameFr} required error={view.attempted && view.problems.nameFr ? labels.required : null} hint={view.assist.hintFor('nameFr')}>
                <Input value={view.nameFr} onChange={(event) => view.setNameFr(event.target.value)} aria-label={labels.nameFr} invalid={view.attempted && view.problems.nameFr} />
              </PropertyCreateField>
            </div>
            <p className="text-label text-muted-foreground">{labels.timezone}: {view.timezone || '-'}</p>
          </section>
          <section id="section-location" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{labels.sectionLocation}</h2>
            <PropertyLocationSection profile={view.profile} city={view.city ?? ''} labels={{ city: labels.city, neighborhood: labels.neighborhood, addressLine: labels.addressLine, locationPrivacy: labels.locationPrivacy, approximateMap: labels.approximateMap, mapHint: labels.mapHint, useCurrentLocation: labels.useCurrentLocation, locationDenied: labels.locationDenied, latitude: labels.latitude, longitude: labels.longitude }} />
          </section>
          <section id="section-amenities" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{labels.sectionAmenities}</h2>
            <AmenityPicker view={view.amenities} value={view.profile.values.amenities} />
          </section>
          <section id="section-descriptions" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{labels.sectionDescriptions}</h2>
            <PropertyCreateDescriptions view={view} />
          </section>
          <section id="section-contact" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{labels.sectionContact}</h2>
            <PropertyContactSection profile={view.profile} labels={{ contactPrivacy: labels.contactPrivacy, guestContactPhone: labels.guestContactPhone, guestContactEmail: labels.guestContactEmail, invalidEmail: labels.invalidEmail, houseRulesEn: labels.houseRulesEn, houseRulesFr: labels.houseRulesFr, petsPolicy: labels.petsPolicy, smokingPolicy: labels.smokingPolicy }} hints={{ houseRulesEn: view.assist.hintFor('houseRulesEn'), houseRulesFr: view.assist.hintFor('houseRulesFr') }} petsOptions={labels.petsOptions} smokingOptions={labels.smokingOptions} />
          </section>
          <PropertyCompletenessCard percentage={view.completeness.percentage} missing={view.completeness.missing} labels={{ title: labels.completeness, missing: labels.completenessMissing, sections: labels.completenessSections, items: labels.completenessItems }} />
        </div>
      </div>
      {view.photosPartial ? <p role="alert" className="text-body text-destructive">{labels.createdPartial}</p> : null}
      <div className="sticky bottom-0 z-10 -mx-3 flex flex-wrap items-center justify-between gap-2 border-t border-border bg-background/95 px-3 py-2 backdrop-blur sm:-mx-4 sm:px-4 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none">
        <p className="text-label text-muted-foreground">{labels.completeness}: <span className="text-body font-semibold text-foreground"><Num value={view.completeness.percentage} /> %</span></p>
        <div className="flex gap-2">
          {view.createdId ? <Button variant="outline" disabled={view.photos.busy} onClick={view.continueToProperty}>{labels.openProperty}</Button> : <Button variant="outline" disabled={view.busy} onClick={view.cancel}>{labels.cancel}</Button>}
          <Button variant="primary" loading={view.busy} onClick={() => void view.submit()}>{view.createdId ? labels.retryPhotos : labels.create}</Button>
        </div>
      </div>
    </div>
  );
}
