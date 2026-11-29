import { AmountInput, Button, Input, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { PlatformPriceView } from '@/hooks/assistantPricing/usePlatformPrice';

type Props = { view: PlatformPriceView };

export default function PlatformPriceForm({ view }: Props) {
  const t = view.labels.t;
  if (!view.visible) return null;
  return (
    <div className="flex flex-col gap-3">
      {view.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.error}</p> : null}
      {view.notice ? <p role="status" className={cn('text-label', textTones.positive)}>{view.notice}</p> : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          <label htmlFor="platform-cdf">{t('cdfPerCredit')}</label>
          <AmountInput id="platform-cdf" value={view.cdfText} onValueChange={view.setCdfText} ariaLabel={t('cdfPerCredit')} />
          <span>{view.cdfSource}</span>
        </div>
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          <label htmlFor="platform-tokens">{t('tokensPerCredit')}</label>
          <AmountInput id="platform-tokens" value={view.tokensText} onValueChange={view.setTokensText} unit={t('exampleTokens')} ariaLabel={t('tokensPerCredit')} />
          <span>{view.tokensSource}</span>
        </div>
      </div>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {t('reason')}
        <Input value={view.reason} onChange={(event) => view.setReason(event.target.value)} placeholder={t('reasonPlaceholder')} aria-label={t('reason')} />
      </label>
      {view.example ? (
        <p className="text-label text-muted-foreground">
          {t('exampleTitle')}: <span className={cn('tabular-nums', textTones.count)}>{view.example.tokens} {t('exampleTokens')}</span> = <span className={cn('tabular-nums', textTones.count)}>{view.example.credits} {t('exampleCredits')}</span> = <span className={cn('tabular-nums', textTones.positive)}>{view.example.charge}</span>
        </p>
      ) : null}
      <div className="flex items-center justify-between gap-2">
        <p className="text-label text-muted-foreground">{view.updatedAt ? `${t('updatedOn')} ${view.updatedAt}` : ''}</p>
        <Button variant="primary" loading={view.busy} disabled={!view.canSave} onClick={() => void view.save()}>{t('save')}</Button>
      </div>
    </div>
  );
}
