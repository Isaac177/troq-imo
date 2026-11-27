import type { SettlementFact } from '@/types/settlements/settlements';

export default function SettlementFacts({ facts }: { facts: SettlementFact[] }) {
  return (
    <dl className="grid grid-cols-1 gap-3 text-body sm:grid-cols-2">
      {facts.map((fact) => (
        <div key={fact.key} className="min-w-0">
          <dt className="text-label text-muted-foreground">{fact.label}</dt>
          <dd className="truncate tabular-nums">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
