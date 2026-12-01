import { Button, cn } from '@mungini/ui-web';
import PlanGlyph from '@/components/plans/PlanGlyph';
import PlanMark from '@/components/plans/PlanMark';
import PlanPattern from '@/components/plans/PlanPattern';
import { themeFor } from '@/components/plans/planThemes';
import type { OwnerPlanView } from '@/hooks/plans/useOwnerPlan';

type Props = { view: OwnerPlanView; card: OwnerPlanView['planCards'][number] };

export default function PlanCard({ view, card }: Props) {
  const theme = themeFor(card.code);
  const labels = view.planCardLabels;
  return (
    <li className={cn('relative flex flex-col rounded-card transition-all duration-300 ease-in-out', theme.surface, theme.padding)}>
      <PlanPattern code={card.code} />
      <div className="relative flex flex-1 flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2.5">
            <PlanGlyph code={card.code} className={cn('size-7', theme.icon_tone)} />
            <span className={cn('text-body font-semibold', theme.title)}>{card.name}</span>
          </span>
          {theme.featured && !card.isCurrent ? <span className="rounded-full bg-background/20 px-2 py-0.5 text-micro font-medium">{labels.popular}</span> : null}
          {card.isCurrent ? <span className={cn('inline-flex items-center gap-1 text-label', theme.muted)}><PlanMark kind="check" className="size-3.5" />{labels.current}</span> : null}
        </div>
        <div className="flex flex-col gap-0.5">
          <p className={cn('font-semibold tabular-nums', theme.price, theme.featured ? 'text-[18px] md:text-[26px]' : 'text-[15px] md:text-title')}>{card.price}</p>
          {card.monthly ? <p className={cn('text-label tabular-nums', theme.muted)}>{card.monthly} {labels.perMonth}</p> : null}
        </div>
        <ul className={cn('flex flex-col gap-1.5 text-label', theme.muted)}>
          <li className="flex items-center gap-2"><PlanMark kind="posts" className="size-4 shrink-0" /><span><span className={cn('font-medium tabular-nums', theme.title)}>{card.limit}</span> {labels.limit.toLowerCase()}</span></li>
          {card.period ? <li className="flex items-center gap-2"><PlanMark kind="period" className="size-4 shrink-0" /><span className="tabular-nums">{card.period}</span></li> : null}
        </ul>
        {card.canChoose ? <Button size="sm" variant="outline" className={cn('mt-auto w-full', theme.button)} disabled={view.pendingBlocksChoice} onClick={() => view.openRequest(card.plan)}>{labels.choose}</Button> : null}
      </div>
    </li>
  );
}
