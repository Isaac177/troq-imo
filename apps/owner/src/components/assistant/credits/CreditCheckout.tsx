import { Smartphone } from 'lucide-react';
import { Button, PhoneField, Select, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import PayCurrencySelect from '@/components/billing/PayCurrencySelect';
import type { AssistantCreditsView } from '@/hooks/assistant/useAssistantCredits';

type Props = { view: AssistantCreditsView };

export default function CreditCheckout({ view }: Props) {
  const t = view.t;
  return (
    <div className="flex flex-col gap-3">
      <PayCurrencySelect pay={view.payCurrency} />
      <div className="flex flex-col gap-1 text-label text-muted-foreground">
        {t('providerLabel')}
        <Select options={view.providerOptions} value={view.provider} onValueChange={view.setProvider} placeholder={t('providerPlaceholder')} ariaLabel={t('providerLabel')} />
      </div>
      <div className="flex flex-col gap-1 text-label text-muted-foreground">
        {t('phoneLabel')}
        <PhoneField value={view.phone} onChange={view.setPhone} fixedCountry="CD" />
      </div>
      <div className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2">
        <span className="text-label text-muted-foreground">{t('summaryTotal')}</span>
        <span className={cn('text-title font-semibold tabular-nums', textTones.positive)}>{view.totalText || '-'}</span>
      </div>
      <p className="text-label text-muted-foreground">{t('howItWorks')}</p>
      {view.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.error}</p> : null}
      {view.notice ? <p role="status" className={cn('text-label', textTones.positive)}>{view.notice}</p> : null}
      <Button variant="primary" className="self-end" icon={<Smartphone />} loading={view.busy} disabled={!view.canSubmit} onClick={() => void view.submit()}>{t('submit')}</Button>
    </div>
  );
}
