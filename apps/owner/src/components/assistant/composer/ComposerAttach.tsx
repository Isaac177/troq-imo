import { ImagePlus } from 'lucide-react';
import { Button } from '@mungini/ui-web';
import type { AssistantComposerView } from '@/hooks/assistant/useAssistantComposer';

type Props = { view: AssistantComposerView };

export default function ComposerAttach({ view }: Props) {
  const label = view.labels.translate('attachPhotos');
  return (
    <Button asChild variant="ghost" size="icon" className={view.canAttach && view.files.length < view.maxAttachments ? '' : 'pointer-events-none opacity-50'}>
      <label aria-label={label} title={label}>
        <ImagePlus aria-hidden="true" />
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png"
          className="sr-only"
          disabled={!view.canAttach || view.files.length >= view.maxAttachments}
          onChange={(event) => {
            view.addFiles(Array.from(event.target.files ?? []));
            event.target.value = '';
          }}
        />
      </label>
    </Button>
  );
}
