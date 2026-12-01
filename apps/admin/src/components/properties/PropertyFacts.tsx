import { Num } from '@mungini/ui-web';
import { usePropertyFacts } from '@/hooks/properties/usePropertyFacts';
import type { AdminPropertyDetail } from '@/types/properties/properties';

type Props = { detail: AdminPropertyDetail };

export default function PropertyFacts({ detail }: Props) {
  const view = usePropertyFacts(detail);
  return (
    <div className="flex flex-col gap-3 border-t border-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-body font-semibold text-foreground">{view.labels.facts}</p>
        {view.completeness !== null ? <p className="text-label text-muted-foreground">{view.labels.title}: <span className="font-semibold tabular-nums text-foreground"><Num value={view.completeness} /> %</span></p> : null}
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {view.facts.map((fact) => (
          <div key={fact.key} className="min-w-0">
            <dt className="text-label text-muted-foreground">{fact.label}</dt>
            <dd className="break-words text-body tabular-nums text-foreground">{typeof fact.value === 'number' ? <Num value={fact.value} /> : fact.value}</dd>
          </div>
        ))}
      </dl>
      {view.missing.length > 0 ? (
        <div className="flex flex-col gap-1">
          <p className="text-label text-muted-foreground">{view.labels.missing}</p>
          <ul className="flex flex-wrap gap-1">
            {view.missing.map((label) => <li key={label} className="rounded-md bg-muted px-2 py-1 text-label text-tone-attention">{label}</li>)}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
