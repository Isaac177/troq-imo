import { cn, Num } from '@mungini/ui-web';
import { statusTextTones } from '@mungini/theme/tones';
import { useCompletenessGroups, type CompletenessIssue } from '@/hooks/properties/useCompletenessGroups';

type Props = {
  baseHref?: string;
  percentage: number;
  missing: CompletenessIssue[];
  labels: { title: string; missing: string; sections: Record<string, string>; items: Record<string, string> };
};

export default function PropertyCompletenessCard({ baseHref = '', percentage, missing, labels }: Props) {
  const tone = percentage >= 80 ? statusTextTones.success : percentage >= 50 ? statusTextTones.warning : statusTextTones.danger;
  const groups = useCompletenessGroups(missing);
  return (
    <div className="rounded-card bg-muted/50 px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-body font-semibold text-foreground">{labels.title}</p>
        <p className={cn('text-title font-semibold tabular-nums', tone)}><Num value={percentage} /> %</p>
      </div>
      {missing.length > 0 ? (
        <div className="mt-2 flex flex-col gap-2">
          <p className="text-label text-muted-foreground">{labels.missing}</p>
          {groups.map(([section, issues]) => (
            <div key={section} className="flex flex-col gap-1">
              <p className="text-label font-medium text-foreground">{labels.sections[section] ?? section}</p>
              <ul className="flex flex-wrap gap-1">
                {issues.map((issue) => (
                  <li key={issue.key}>
                    <a href={`${baseHref}#section-${section}`} className="inline-flex rounded-md bg-background px-2 py-1 text-label text-tone-attention">
                      {labels.items[issue.key] ?? issue.key}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
