import { Smartphone } from 'lucide-react';
import { AmountInput, Button, Drawer, PhoneField, Select, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import PayCurrencySelect from '@/components/billing/PayCurrencySelect';
import type { TopupPanelView } from '@/hooks/credits/useTopupPanel';

type Props = { panel: TopupPanelView };

export default function TopupDrawer({ panel }: Props) {
  const form = panel.form;
  const t = form.t;

  return (
    <Drawer
      open={panel.open}
      onOpenChange={panel.changeOpen}
      title={t('topup.title')}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={() => panel.changeOpen(false)}>{t('topup.close')}</Button>
          <Button variant="primary" size="sm" icon={<Smartphone />} loading={form.busy} disabled={!form.canSubmit} onClick={() => void form.submit()}>{t('topup.submit')}</Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <p className="text-label text-muted-foreground">{t('topup.description')}</p>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('topup.amountLabel')}
          <AmountInput value={form.amountText} onValueChange={form.changeAmount} unit={form.unit} ariaLabel={t('topup.amountLabel')} invalid={form.invalid} placeholder="0" />
        </label>
        <div className="flex flex-wrap gap-2">
          {form.quick.map((item) => (
            <Button key={item.value} variant="outline" size="sm" onClick={() => form.pick(item.value)}>{item.label}</Button>
          ))}
        </div>
        <p className={cn('text-label', form.invalid ? textTones.problem : 'text-muted-foreground')}>{form.rangeText}</p>
        <PayCurrencySelect pay={form.payCurrency} />
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('topup.providerLabel')}
          <Select options={form.providerOptions} value={form.provider} onValueChange={form.setProvider} placeholder={t('topup.providerPlaceholder')} ariaLabel={t('topup.providerLabel')} />
        </div>
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('topup.phoneLabel')}
          <PhoneField value={form.phone} onChange={form.setPhone} fixedCountry="CD" />
        </div>
        <div className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2">
          <span className="text-label text-muted-foreground">{t('topup.total')}</span>
          <span className={cn('text-title font-semibold tabular-nums', textTones.positive)}>{form.totalText || '-'}</span>
        </div>
        <p className="text-label text-muted-foreground">{t('topup.howItWorks')}</p>
        {form.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{form.error}</p> : null}
        {form.notice ? <p role="status" className={cn('text-label', textTones.positive)}>{form.notice}</p> : null}
      </div>
    </Drawer>
  );
}
