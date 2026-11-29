import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Section, Skeleton } from '@mungini/ui-web';
import PropertyPhotos from '@/components/properties/PropertyPhotos';
import { usePropertyWorkspace } from '@/hooks/properties/usePropertyWorkspace';

export default function PropertyMediaView() {
  const view = usePropertyWorkspace();
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to={view.propertyHref}><ArrowLeft aria-hidden="true" />{view.labels.back}</Link></Button>
      {view.loading ? <Skeleton shape="block" aria-label={view.labels.loading} /> : null}
      {view.error ? <p role="alert" className="text-body text-destructive">{view.error}</p> : null}
      {!view.loading && !view.item ? <Button variant="outline" size="sm" onClick={() => void view.refresh()} className="self-start">{view.labels.retry}</Button> : null}
      {view.item ? <Section title={view.labels.photos} description={view.name}><PropertyPhotos propertyId={view.propertyId} onChanged={() => void view.refresh()} /></Section> : null}
    </div>
  );
}
