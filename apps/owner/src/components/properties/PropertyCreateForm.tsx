import { Button, Select } from '@mungini/ui-web';
import PropertyCreateDescriptions from '@/components/properties/PropertyCreateDescriptions';
import PropertyCreateField from '@/components/properties/PropertyCreateField';
import PropertyCreateIdentity from '@/components/properties/PropertyCreateIdentity';
import PropertyCreatePhotos from '@/components/properties/PropertyCreatePhotos';
import PropertyTypeFields from '@/components/properties/PropertyTypeFields';
import type { PropertyCreateView } from '@/hooks/properties/usePropertyCreate';

type Props = { view: PropertyCreateView };

export default function PropertyCreateForm({ view }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-label text-muted-foreground">{view.labels.requiredNote}</p>
      {view.formError ? <p role="alert" className="text-body text-destructive">{view.formError}</p> : null}
      {view.owners.length > 1 ? (
        <PropertyCreateField label={view.labels.owner} className="sm:max-w-sm">
          <Select options={view.owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName }))} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={view.labels.owner} />
        </PropertyCreateField>
      ) : null}
      <div className="flex flex-col gap-3">
        <h2 className="text-body font-semibold">{view.labels.sectionType}</h2>
        <PropertyTypeFields view={view.typeFields} attempted={view.attempted} typeMessage={view.labels.typeRequired} />
      </div>
      <div className="flex flex-col gap-3 border-t border-border pt-6">
        <h2 className="text-body font-semibold">{view.labels.sectionIdentity}</h2>
        <PropertyCreateIdentity view={view} />
      </div>
      <div className="flex flex-col gap-3 border-t border-border pt-6">
        <h2 className="text-body font-semibold">{view.labels.sectionDescriptions}</h2>
        <PropertyCreateDescriptions view={view} />
      </div>
      <div className="flex flex-col gap-3 border-t border-border pt-6">
        <h2 className="text-body font-semibold">{view.labels.sectionPhotos}</h2>
        <PropertyCreatePhotos view={view} />
      </div>
      {view.photosPartial ? <p role="alert" className="text-body text-destructive">{view.labels.createdPartial}</p> : null}
      <div className="flex justify-end gap-2">
        {view.createdId ? <Button variant="outline" disabled={view.photos.running} onClick={view.continueToProperty}>{view.labels.openProperty}</Button> : <Button variant="outline" disabled={view.busy} onClick={view.cancel}>{view.labels.cancel}</Button>}
        <Button variant="primary" loading={view.busy} onClick={() => void view.submit()}>{view.createdId ? view.labels.retryPhotos : view.labels.create}</Button>
      </div>
    </div>
  );
}
