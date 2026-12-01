import { cn, Num, RecordNumber } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Archive, ArrowLeft, CheckCircle2, History, PauseCircle, Pencil, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, ConfirmDialog, Section, Skeleton } from '@mungini/ui-web';
import EvidenceList from '@/components/assistant/EvidenceList';
import PropertyContent from '@/components/properties/PropertyContent';
import PropertyAmenities from '@/components/properties/PropertyAmenities';
import PropertyPhotos from '@/components/properties/PropertyPhotos';
import PropertyCompletenessCard from '@/components/properties/PropertyCompletenessCard';
import PropertyPosts from '@/components/properties/PropertyPosts';
import PropertyRevisions from '@/components/properties/PropertyRevisions';
import PropertyUnits from '@/components/properties/PropertyUnits';
import { usePropertyWorkspace } from '@/hooks/properties/usePropertyWorkspace';

export default function PropertyDetailView() {
  const view = usePropertyWorkspace();
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to="/properties"><ArrowLeft aria-hidden="true" />{view.labels.properties}</Link></Button>
      {view.loading ? <div aria-label={view.labels.loading} className="space-y-3"><Skeleton shape="block" /><Skeleton shape="block" /></div> : null}
      {view.error ? <p role="alert" className="text-body text-destructive">{view.error}</p> : null}
      {!view.loading && !view.item ? <Button variant="outline" size="sm" onClick={() => void view.refresh()} className="self-start">{view.labels.retry}</Button> : null}
      {view.item ? <>
        <Section title={view.name} description={view.labels.details} actions={<div className="flex gap-2"><Button asChild variant="outline" size="sm"><Link to={view.editHref} aria-label={view.labels.edit} title={view.labels.edit}><Pencil aria-hidden="true" /><span className="hidden sm:inline">{view.labels.edit}</span></Link></Button><Button asChild variant="outline" size="sm"><Link to={view.assistantHref} aria-label={view.labels.askAi} title={view.labels.askAi}><Sparkles aria-hidden="true" /><span className="hidden sm:inline">{view.labels.askAi}</span></Link></Button><Button asChild variant="outline" size="sm"><Link to={view.activityHref} aria-label={view.labels.activity} title={view.labels.activity}><History aria-hidden="true" /><span className="hidden sm:inline">{view.labels.activity}</span></Link></Button></div>}>
          <dl className="grid grid-cols-2 gap-4 text-body md:grid-cols-4">
            <div><dt className="text-label text-muted-foreground">{view.labels.recordNumber}</dt><dd><RecordNumber value={view.item.recordNumber} /></dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.status}</dt><dd className="font-medium">{view.status}</dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.city}</dt><dd className={textTones.place}>{view.item.city}</dd></div>
            <div className="col-span-2"><dt className="text-label text-muted-foreground">{view.labels.address}</dt><dd className={textTones.place}>{view.item.addressLine}</dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.photos}</dt><dd className={cn(textTones.count, 'tabular-nums')}><Num value={view.item.photoCount} /></dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.publishedRevision}</dt><dd className="tabular-nums text-muted-foreground"><Num value={view.item.publishedRevision} /></dd></div>
            {view.stays ? <div><dt className="text-label text-muted-foreground">{view.labels.unitTypes}</dt><dd className={cn(textTones.count, 'tabular-nums')}><Num value={view.item.unitTypeCount} /></dd></div> : null}
            {view.stays ? <div><dt className="text-label text-muted-foreground">{view.labels.units}</dt><dd className={cn(textTones.count, 'tabular-nums')}><Num value={view.item.unitCount} /></dd></div> : null}
            {view.stays ? <div><dt className="text-label text-muted-foreground">{view.labels.openReservations}</dt><dd className={cn(textTones.count, 'tabular-nums')}><Num value={view.item.openReservations} /></dd></div> : null}
            {view.stays ? <div><dt className="text-label text-muted-foreground">{view.labels.pendingRequests}</dt><dd className="tabular-nums"><Num value={view.item.pendingRequests} /></dd></div> : null}
          </dl>
          <PropertyCompletenessCard baseHref={view.editHref} percentage={view.completeness.percentage} missing={view.completeness.missing} labels={{ title: view.labels.completeness, missing: view.labels.completenessMissing, sections: view.labels.completenessSections, items: view.labels.completenessItems }} />
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {view.factRows.map(([key, value]) => (
              <div key={String(key)}>
                <dt className="text-label text-muted-foreground">{view.factLabel(String(key))}</dt>
                <dd className="text-body tabular-nums text-foreground">{typeof value === 'number' ? <Num value={value} /> : view.factValue(String(key), value)}</dd>
              </div>
            ))}
          </dl>
          <PropertyContent descriptions={view.content.descriptions} rules={view.content.rules} policies={view.content.policies} />
          <PropertyAmenities title={view.labels.amenities} items={view.amenities} />
          <div><p className="text-label text-muted-foreground">{view.labels.guestContact}</p><p className="text-body">{view.item.effectiveGuestContactEmail}</p><p className="text-body tabular-nums">{view.item.effectiveGuestContactPhone}</p></div>
          {view.blockerLabels.length > 0 ? <div><p className="text-label text-muted-foreground">{view.labels.blockers}</p><ul className="list-inside list-disc text-body">{view.blockerLabels.map((label) => <li key={label}>{label}</li>)}</ul></div> : null}
          <div className="flex flex-wrap gap-2">
            {view.canPublish ? <Button size="sm" variant="primary" icon={<CheckCircle2 />} onClick={() => view.openLifecycle('PUBLISH')}>{view.labels.publish}</Button> : null}
            {view.canPause ? <Button size="sm" variant="outlineCaution" icon={<PauseCircle />} onClick={() => view.openLifecycle('PAUSE')}>{view.labels.pause}</Button> : null}
            {view.canArchive ? <Button size="sm" variant="outlineDanger" icon={<Archive />} onClick={() => view.openLifecycle('ARCHIVE')}>{view.labels.archive}</Button> : null}
          </div>
        </Section>
        <Section title={view.labels.photos} description={view.name}><PropertyPhotos propertyId={view.propertyId} onChanged={() => void view.refresh()} /></Section>
        <EvidenceList recordType="property" recordId={view.propertyId} />
        <PropertyPosts ownerId={view.item.ownerId} propertyId={view.propertyId} />
        {view.stays ? <PropertyUnits propertyId={view.propertyId} onChanged={() => void view.refresh()} /> : null}
        <PropertyRevisions propertyId={view.propertyId} onChanged={() => void view.refresh()} />
      </> : null}
      <ConfirmDialog open={view.action !== null} onOpenChange={(open) => (open ? undefined : view.setAction(null))} title={view.title} description={view.body} confirmLabel={view.confirm} cancelLabel={view.labels.close} destructive={view.action === 'ARCHIVE'} loading={view.busy} onConfirm={() => void view.submitLifecycle()} />
    </div>
  );
}
