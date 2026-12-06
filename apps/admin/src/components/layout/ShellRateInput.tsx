import { Input, cn } from '@mungini/ui-web';
import { useShellRate } from '@/hooks/layout/useShellRate';

export default function ShellRateInput() {
  const rate = useShellRate();
  if (!rate.allowed) return null;
  return (
    <label className="hidden items-center gap-1.5 text-label text-muted-foreground md:flex" title={rate.hint}>
      <span className="whitespace-nowrap">1 USD =</span>
      <Input
        inputMode="decimal"
        value={rate.text}
        disabled={rate.busy}
        invalid={rate.failed}
        aria-label={rate.label}
        onChange={(event) => rate.change(event.target.value)}
        onBlur={() => void rate.commit()}
        onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }}
        className={cn('h-9 w-[88px] text-right tabular-nums duration-200 ease-in-out')}
      />
      <span>CDF</span>
    </label>
  );
}
