import { Mic, MicOff } from 'lucide-react';
import { Button } from '@mungini/ui-web';
import type { AssistantComposerView } from '@/hooks/assistant/useAssistantComposer';

type Props = { view: AssistantComposerView };

export default function ComposerDictation({ view }: Props) {
  if (!view.dictation.supported) return null;
  const label = view.labels.translate(view.dictation.listening ? 'dictateStop' : 'dictate');
  return (
    <Button variant={view.dictation.listening ? 'outlineDanger' : 'ghost'} size="icon" icon={view.dictation.listening ? <MicOff className="animate-dot" /> : <Mic />} aria-label={label} title={label} aria-pressed={view.dictation.listening} onClick={view.dictation.toggle} />
  );
}
