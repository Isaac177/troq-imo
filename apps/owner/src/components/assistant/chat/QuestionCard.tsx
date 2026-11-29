import { CircleHelp } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';

type Props = { prompt: string };

export default function QuestionCard({ prompt }: Props) {
  return (
    <div className="flex animate-rise items-start gap-2.5 rounded-xl bg-muted px-3.5 py-3">
      <CircleHelp className={cn('mt-0.5 size-4 shrink-0', textTones.attention)} aria-hidden="true" />
      <p className="whitespace-pre-line break-words text-body font-medium text-foreground">{prompt}</p>
    </div>
  );
}
