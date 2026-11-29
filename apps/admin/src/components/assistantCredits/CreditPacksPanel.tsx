import { Switch, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { CreditPacksView } from '@/hooks/assistantCredits/useCreditPacks';

type Props = { view: CreditPacksView };

export default function CreditPacksPanel({ view }: Props) {
  if (!view.visible) return null;
  const t = view.labels.t;
  return (
    <div className="flex flex-col gap-2">
      <div>
        <h2 className="text-title font-semibold text-foreground">{t('packsTitle')}</h2>
        <p className="text-label text-muted-foreground">{t('packsSubtitle')}</p>
      </div>
      {view.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.error}</p> : null}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {view.items.map((pack) => (
          <li key={pack.credits} className="flex items-center justify-between gap-2 rounded-lg bg-muted/60 px-3 py-2">
            <span className="flex flex-col">
              <span className={cn('text-body font-semibold tabular-nums', textTones.count)}>{pack.text}</span>
              <span className="text-micro text-muted-foreground">{t('packLabel')}</span>
            </span>
            <Switch checked={pack.active} disabled={view.busy === pack.credits} ariaLabel={`${pack.text} ${t('packLabel')}: ${pack.active ? t('packActive') : t('packInactive')}`} onCheckedChange={(checked) => void view.toggle(pack.credits, checked)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
