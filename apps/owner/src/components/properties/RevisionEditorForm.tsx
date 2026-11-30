import { Input, Textarea } from '@mungini/ui-web';
import PropertyCreateField from '@/components/properties/PropertyCreateField';
import AmenityPicker from '@/components/properties/AmenityPicker';
import PropertyContactSection from '@/components/properties/PropertyContactSection';
import PropertyFormNav from '@/components/properties/PropertyFormNav';
import PropertyLocationSection from '@/components/properties/PropertyLocationSection';
import PropertyTypeFields from '@/components/properties/PropertyTypeFields';
import type { RevisionEditorView } from '@/hooks/properties/useRevisionEditor';

type Props = { view: RevisionEditorView };

export default function RevisionEditorForm({ view }: Props) {
  const labels = view.labels;
  const sections = [
    { key: 'facts', label: labels.sectionFacts },
    { key: 'location', label: labels.sectionLocation },
    { key: 'amenities', label: labels.sectionAmenities },
    { key: 'descriptions', label: labels.sectionDescriptions },
    { key: 'contact', label: labels.sectionContact },
  ];
  return (
    <div className="flex flex-col gap-4">
      {view.assist.message ? <p role="alert" className="text-label text-destructive">{view.assist.message}</p> : null}
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
      {view.blockerLabels.length > 0 ? (
        <div>
          <p className="text-label text-muted-foreground">{view.labels.blockers}</p>
          <ul className="mt-1 list-inside list-disc text-body">{view.blockerLabels.map((label) => <li key={label}>{label}</li>)}</ul>
        </div>
      ) : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[160px_minmax(0,1fr)]">
        <div className="lg:pt-1"><PropertyFormNav sections={sections} /></div>
        <div className="flex min-w-0 flex-col gap-5">
          <section id="section-facts" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{labels.sectionFacts}</h2>
            <PropertyTypeFields view={view.typeFields} badges={view.badges} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <PropertyCreateField label={view.labels.nameEn} hint={view.assist.hintFor('nameEn')}>
                <Input value={view.nameEn} onChange={(event) => view.setNameEn(event.target.value)} aria-label={view.labels.nameEn} />
              </PropertyCreateField>
              <PropertyCreateField label={view.labels.nameFr} hint={view.assist.hintFor('nameFr')}>
                <Input value={view.nameFr} onChange={(event) => view.setNameFr(event.target.value)} aria-label={view.labels.nameFr} />
              </PropertyCreateField>
            </div>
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
            <PropertyCreateField label={view.labels.descriptionEn} hint={view.assist.hintFor('descriptionEn')}>
              <Textarea rows={3} value={view.descriptionEn} onChange={(event) => view.setDescriptionEn(event.target.value)} aria-label={view.labels.descriptionEn} />
            </PropertyCreateField>
            <PropertyCreateField label={view.labels.descriptionFr} hint={view.assist.hintFor('descriptionFr')}>
              <Textarea rows={3} value={view.descriptionFr} onChange={(event) => view.setDescriptionFr(event.target.value)} aria-label={view.labels.descriptionFr} />
            </PropertyCreateField>
            {view.stays ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="flex flex-col gap-1 text-label text-muted-foreground">
                  {view.labels.checkInFrom}
                  <Input type="time" value={view.checkInFrom} onChange={(event) => view.setCheckInFrom(event.target.value)} aria-label={view.labels.checkInFrom} />
                </label>
                <label className="flex flex-col gap-1 text-label text-muted-foreground">
                  {view.labels.checkInUntil}
                  <Input type="time" value={view.checkInUntil} onChange={(event) => view.setCheckInUntil(event.target.value)} aria-label={view.labels.checkInUntil} />
                </label>
                <label className="flex flex-col gap-1 text-label text-muted-foreground">
                  {view.labels.checkOutBy}
                  <Input type="time" value={view.checkOutBy} onChange={(event) => view.setCheckOutBy(event.target.value)} aria-label={view.labels.checkOutBy} />
                </label>
              </div>
            ) : null}
          </section>
          <section id="section-contact" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-body font-semibold">{labels.sectionContact}</h2>
            <PropertyContactSection showRules profile={view.profile} labels={{ contactPrivacy: labels.contactPrivacy, guestContactPhone: labels.guestContactPhone, guestContactEmail: labels.guestContactEmail, invalidEmail: labels.invalidEmail, houseRulesEn: labels.houseRulesEn, houseRulesFr: labels.houseRulesFr, petsPolicy: labels.petsPolicy, smokingPolicy: labels.smokingPolicy }} hints={{ houseRulesEn: view.assist.hintFor('houseRulesEn'), houseRulesFr: view.assist.hintFor('houseRulesFr') }} petsOptions={labels.petsOptions} smokingOptions={labels.smokingOptions} />
          </section>
        </div>
      </div>
    </div>
  );
}
