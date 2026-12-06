import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Button, RecordNumber, Section, Skeleton, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import AdminPropertyPhotos from '@/components/properties/AdminPropertyPhotos';
import PropertyAmenitiesList from '@/components/properties/PropertyAmenitiesList';
import PropertyPostsList from '@/components/properties/PropertyPostsList';
import PropertyRevisionsList from '@/components/properties/PropertyRevisionsList';
import PropertyFacts from '@/components/properties/PropertyFacts';
import PropertyAdminActions from '@/components/properties/PropertyAdminActions';
import PropertySuspendDialog from '@/components/properties/PropertySuspendDialog';
import { useAdminPropertyDetail } from '@/hooks/properties/useAdminPropertyDetail';
import PropertyTabs from '@/components/entityTabs/PropertyTabs';
import MoveToTrash from '@/components/trash/MoveToTrash';
import NameCell from '@/components/table/NameCell';

export default function PropertyDetailView() {
  const { propertyId = '' } = useParams();
  const view = useAdminPropertyDetail(propertyId);
  const item = view.detail;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to="/properties"><ArrowLeft aria-hidden="true" />{view.labels.back}</Link></Button>
      {view.loading && !item ? <div aria-label={view.labels.loading} className="space-y-2"><Skeleton shape="line" /><Skeleton shape="line" /><Skeleton shape="block" /></div> : null}
      {view.error ? <p role="alert" className="text-label text-destructive">{view.labels.error}</p> : null}
      {item ? (
        <Section title={view.name} description={view.labels.property} actions={<div className="flex flex-wrap items-center gap-2"><RecordNumber value={item.recordNumber} /><StatusDot tone={statusToneFor(item.status)} label={view.statusLabel(item.status)} /><MoveToTrash kind="property" id={item.id} name={view.name} backTo="/properties" /></div>}>
          {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
          {view.formError ? <p role="alert" className="text-label text-destructive">{view.formError}</p> : null}
          <PropertyAdminActions view={view} />
          <dl className="grid grid-cols-2 gap-3 text-body md:grid-cols-4">
            <div><dt className="text-label text-muted-foreground">{view.labels.owner}</dt><dd className={textTones.people}><NameCell name={item.ownerName} ownerId={item.ownerId} className="font-normal" /> {item.ownerStatus}</dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.city}</dt><dd className={textTones.place}>{item.city}</dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.neighborhood}</dt><dd className={textTones.place}>{item.neighborhood}</dd></div>
            <div className="col-span-2 md:col-span-1"><dt className="text-label text-muted-foreground">{view.labels.address}</dt><dd className={textTones.place}>{item.addressLine}</dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.unitTypes} / {view.labels.units}</dt><dd className={cn(textTones.count, 'tabular-nums')}><Num value={item.unitTypeCount} /> / <Num value={item.unitCount} /></dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.photos}</dt><dd className={cn(textTones.count, 'tabular-nums')}><Num value={item.photoCount} /></dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.publishedRevision}</dt><dd className="tabular-nums text-muted-foreground"><Num value={item.publishedRevision} /></dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.pendingRequests}</dt><dd className="tabular-nums"><Num value={item.pendingRequests} /></dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.openReservations}</dt><dd className={cn(textTones.count, 'tabular-nums')}><Num value={item.openReservations} /></dd></div>
          </dl>
          <PropertyFacts detail={item} />
          <AdminPropertyPhotos propertyId={propertyId} />
          <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 md:grid-cols-2">
            <div>
              <p className="text-label text-muted-foreground">{view.labels.descriptionEn}</p>
              <p className="mt-1 whitespace-pre-wrap text-body">{item.descriptionEn || '—'}</p>
            </div>
            <div>
              <p className="text-label text-muted-foreground">{view.labels.descriptionFr}</p>
              <p className="mt-1 whitespace-pre-wrap text-body">{item.descriptionFr || '—'}</p>
            </div>
            <div>
              <p className="text-label text-muted-foreground">{view.labels.houseRulesEn}</p>
              <p className="mt-1 whitespace-pre-wrap text-body">{item.houseRulesEn || '—'}</p>
            </div>
            <div>
              <p className="text-label text-muted-foreground">{view.labels.houseRulesFr}</p>
              <p className="mt-1 whitespace-pre-wrap text-body">{item.houseRulesFr || '—'}</p>
            </div>
          </div>
          <dl className="grid grid-cols-1 gap-3 border-t border-border pt-4 text-body sm:grid-cols-2">
            <div><dt className="text-label text-muted-foreground">{view.labels.checkIn} / {view.labels.checkOut}</dt><dd className="tabular-nums text-muted-foreground">{item.checkInFrom ?? '—'} / {item.checkOutBy ?? '—'}</dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.pets} / {view.labels.smoking}</dt><dd>{view.policy(item.petsPolicy)} / {view.policy(item.smokingPolicy)}</dd></div>
            <div className="sm:col-span-2"><dt className="text-label text-muted-foreground">{view.labels.guestContact}</dt><dd className={textTones.people}>{item.guestContactEmail} · {item.guestContactPhone}</dd></div>
          </dl>
          <PropertyAmenitiesList title={view.labels.amenities} empty={view.labels.noAmenities} items={view.amenities} />
          <PropertyPostsList propertyId={propertyId} timezone={item.timezone} />
          <PropertyRevisionsList propertyId={propertyId} timezone={item.timezone} />
          <PropertyTabs propertyId={propertyId} />
        </Section>
      ) : null}
      <PropertySuspendDialog view={view} />
    </div>
  );
}
