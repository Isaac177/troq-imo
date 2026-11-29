import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Section, Skeleton } from '@mungini/ui-web';
import RevisionEditorForm from '@/components/properties/RevisionEditorForm';
import { usePropertyEdit } from '@/hooks/properties/usePropertyEdit';

export default function PropertyEditView() {
  const view = usePropertyEdit();
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to={view.propertyHref}><ArrowLeft aria-hidden="true" />{view.labels.back}</Link></Button>
      {view.state === 'loading' ? <Skeleton shape="block" aria-label={view.labels.loading} /> : null}
      {view.state === 'underReview' ? <p role="status" className="text-body text-muted-foreground">{view.labels.underReview}</p> : null}
      {view.state === 'unavailable' ? <p role="alert" className="text-body text-destructive">{view.labels.unavailable}</p> : null}
      {view.state === 'ready' ? (
        <Section
          title={view.labels.title}
          actions={
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" loading={view.editor.busy} onClick={() => void view.editor.saveDraft()}>{view.editor.labels.saveDraft}</Button>
              <Button size="sm" variant="primary" loading={view.editor.busy} disabled={!view.editor.typeFields.ready} onClick={() => void view.editor.saveAndSubmit()}>{view.editor.labels.saveAndSubmit}</Button>
            </div>
          }
        >
          <RevisionEditorForm view={view.editor} />
        </Section>
      ) : null}
    </div>
  );
}
