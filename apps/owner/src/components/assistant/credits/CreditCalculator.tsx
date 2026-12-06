import { ArrowLeftRight } from 'lucide-react';
import { AmountInput, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { AssistantCreditsView } from '@/hooks/assistant/useAssistantCredits';

type Props = { view: AssistantCreditsView };

export default function CreditCalculator({ view }: Props) {
  const t = view.t;
  const converter = view.converter;
  const invalid = converter.creditsText !== '' && !converter.inRange;
  return (
    <div className="flex flex-col gap-2">
      <div>
        <p className="text-body font-semibold text-foreground">{t('calcTitle')}</p>
        <p className="text-label text-muted-foreground">{t('calcHint')}</p>
      </div>
      <div className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[1fr_auto_1fr]">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('amountLabel')}
          <AmountInput value={converter.amountText} onValueChange={converter.changeAmount} unit={converter.unit} ariaLabel={t('amountLabel')} placeholder="0" />
        </label>
        <ArrowLeftRight className="mb-2.5 hidden size-4 text-muted-foreground sm:block" aria-hidden="true" />
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('creditsLabel')}
          <AmountInput value={converter.creditsText} onValueChange={converter.changeCredits} unit={t('creditsUnit')} ariaLabel={t('creditsLabel')} invalid={invalid} placeholder="0" />
        </label>
      </div>
      <p className={cn('text-label', invalid ? textTones.problem : 'text-muted-foreground')}>{view.rangeText}</p>
      {converter.credits > 0 ? <p className="text-label tabular-nums text-muted-foreground">{view.tokensText} {t('tokensAbout')}</p> : null}
      {converter.roundedDown ? <p className={cn('text-label tabular-nums', textTones.attention)}>{t('chargedLabel')}: {view.totalText}</p> : null}
    </div>
  );
}
