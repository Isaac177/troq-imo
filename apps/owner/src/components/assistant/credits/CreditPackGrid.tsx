import { Check } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { AssistantCreditsView } from '@/hooks/assistant/useAssistantCredits';

type Props = { view: AssistantCreditsView };

export default function CreditPackGrid({ view }: Props) {
  if (view.packView.length === 0) return <p className="text-body text-muted-foreground">{view.t('noPacks')}</p>;
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4" role="radiogroup" aria-label={view.t('packsTitle')}>
      {view.packView.map((pack, index) => (
        <li key={pack.credits} className="animate-rise" style={{ animationDelay: `${index * 50}ms` }}>
          <button
            type="button"
            role="radio"
            aria-checked={pack.active}
            onClick={() => view.converter.pick(pack.credits)}
            className={cn('relative flex h-full w-full flex-col gap-1.5 rounded-xl p-3 text-left transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', pack.active ? 'bg-primary/10' : 'bg-muted/60 hover:bg-muted')}
          >
            {pack.active ? <Check className={cn('absolute right-2 top-2 size-4', textTones.identity)} aria-hidden="true" /> : null}
            <span className={cn('text-[20px] font-semibold leading-none tabular-nums', textTones.count)}>{pack.credits_text}</span>
            <span className="text-label text-muted-foreground">{view.t('creditsUnit')}</span>
            <span className={cn('mt-1 text-body font-medium tabular-nums', textTones.positive)}>{pack.price}</span>
            <span className="text-micro tabular-nums text-muted-foreground">{pack.tokens} {view.t('tokensAbout')}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
