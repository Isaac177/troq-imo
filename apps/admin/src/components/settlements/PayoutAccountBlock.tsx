import type { PayoutAccountLine } from '@/types/settlements/settlements';

type Props = {
  title: string;
  lines: PayoutAccountLine[];
  missing: boolean;
  error: boolean;
  missingLabel: string;
  errorLabel: string;
};

export default function PayoutAccountBlock({ title, lines, missing, error, missingLabel, errorLabel }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-label text-muted-foreground">{title}</p>
      {error ? <p role="alert" className="text-label text-destructive">{errorLabel}</p> : null}
      {missing ? <p className="text-label text-muted-foreground">{missingLabel}</p> : null}
      {lines.length > 0 ? (
        <dl className="grid grid-cols-1 gap-2 text-body sm:grid-cols-2">
          {lines.map((line) => (
            <div key={line.key} className="min-w-0">
              <dt className="text-label text-muted-foreground">{line.label}</dt>
              <dd className="whitespace-nowrap tabular-nums">{line.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}
