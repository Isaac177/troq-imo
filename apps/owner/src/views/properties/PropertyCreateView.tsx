import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Section, Select } from '@mungini/ui-web';
import PropertyCreateForm from '@/components/properties/PropertyCreateForm';
import { usePropertyListNavigation } from '@/hooks/properties/usePropertyListNavigation';

export default function PropertyCreateView() {
  const view = usePropertyListNavigation();
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to="/properties"><ArrowLeft aria-hidden="true" />{view.labels.title}</Link></Button>
      <Section title={view.labels.createProperty}>
        {view.owners.length > 1 ? <div className="flex flex-col gap-1"><span className="text-label text-muted-foreground">{view.ownerLabel}</span><Select options={view.owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName }))} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={view.ownerLabel} /></div> : null}
        <PropertyCreateForm view={view} onCancel={view.closeCreatePage} />
      </Section>
    </div>
  );
}
