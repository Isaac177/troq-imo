import { formatNumber } from '@mungini/utils';

type Fact = { key: string; label: string; value: string | number | boolean | null | undefined };
type Props = { facts: Fact[]; language: string; yes: string };

const show = (value: Fact['value'], language: string, yes: string) => {
  if (typeof value === 'number') return formatNumber(value, language);
  if (typeof value === 'boolean') return value ? yes : '';
  return String(value ?? '');
};

export default function PostFacts({ facts, language, yes }: Props) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-4 md:grid-cols-3">
      {facts.map((fact) => (
        <div key={fact.key} className="flex flex-col gap-0.5">
          <dt className="text-label text-muted-foreground">{fact.label}</dt>
          <dd className="text-body font-medium tabular-nums">{show(fact.value, language, yes)}</dd>
        </div>
      ))}
    </dl>
  );
}
