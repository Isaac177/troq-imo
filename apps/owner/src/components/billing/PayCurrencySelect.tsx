import { Select } from '@mungini/ui-web';
import type { PayCurrencyView } from '@/hooks/billing/usePayCurrencySelect';

type Props = { pay: PayCurrencyView };

export default function PayCurrencySelect({ pay }: Props) {
  if (!pay.multi) return null;
  return (
    <div className="flex flex-col gap-1 text-label text-muted-foreground">
      {pay.label}
      <Select options={pay.selectOptions} value={pay.currency} onValueChange={pay.setCurrency} ariaLabel={pay.label} />
      <span>{pay.hint}</span>
    </div>
  );
}
