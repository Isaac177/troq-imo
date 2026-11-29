import { Sparkles } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';

type Props = { greeting: string; subtitle: string };

export default function AssistantHero({ greeting, subtitle }: Props) {
  return (
    <div className="flex animate-rise flex-col items-center gap-2 text-center">
      <span className={cn('mb-1 flex size-12 items-center justify-center rounded-full bg-muted md:size-14', textTones.identity)} aria-hidden="true">
        <Sparkles className="size-6 md:size-7" />
      </span>
      <h1 className="text-[18px] font-semibold text-foreground md:text-[28px] md:leading-9">{greeting}</h1>
      <p className="text-body text-muted-foreground">{subtitle}</p>
    </div>
  );
}
