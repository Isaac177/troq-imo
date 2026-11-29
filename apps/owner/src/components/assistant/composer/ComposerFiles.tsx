import { ImageIcon, X } from 'lucide-react';
import { Button, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { AssistantComposerView } from '@/hooks/assistant/useAssistantComposer';

type Props = { view: AssistantComposerView };

export default function ComposerFiles({ view }: Props) {
  if (view.files.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {view.files.map((file, index) => (
        <li key={`${file.name}-${index}`} className="flex max-w-[200px] animate-rise items-center gap-1.5 rounded-lg bg-muted py-0.5 pl-2 pr-0.5">
          <ImageIcon className={cn('size-3.5 shrink-0', textTones.people)} aria-hidden="true" />
          <span className="truncate text-label text-foreground">{file.name}</span>
          <Button variant="ghostDanger" size="icon" icon={<X />} className="size-6" aria-label={view.labels.translate('removeFile')} title={view.labels.translate('removeFile')} onClick={() => view.removeFile(index)} />
        </li>
      ))}
    </ul>
  );
}
