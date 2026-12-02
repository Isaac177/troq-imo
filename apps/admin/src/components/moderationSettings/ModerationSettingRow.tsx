import { RotateCcw, Save } from 'lucide-react';
import { Button, Input } from '@mungini/ui-web';
import type { ModerationSettingsView } from '@/hooks/moderationSettings/useModerationSettings';
import type { SettingRule } from '@/types/moderationSettings/moderationSettings';

type Props = { view: ModerationSettingsView; rule: SettingRule };

export default function ModerationSettingRow({ view, rule }: Props) {
  const dirty = view.dirty(rule.key);
  const busy = view.busyKey === rule.key;
  const problem = view.problems[rule.key];
  const updated = view.updatedOn(rule.key);
  return (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="min-w-0 sm:max-w-[55%]">
        <p className="text-body font-medium">{view.labels.name(rule.key)}</p>
        <p className="text-label text-muted-foreground">{view.labels.help(rule.key)}</p>
        {updated ? <p className="text-label text-muted-foreground tabular-nums">{updated}</p> : null}
      </div>
      <div className="flex flex-col gap-1 sm:items-end">
        <div className="flex items-center gap-2">
          <div className="w-24">
            <Input
              type="number"
              inputMode="numeric"
              value={view.draft[rule.key] ?? ''}
              min={rule.min}
              max={rule.max}
              onChange={(event) => view.change(rule.key, event.target.value)}
              aria-label={view.labels.name(rule.key)}
            />
          </div>
          <span className="w-14 text-label text-muted-foreground">{view.labels.unit(rule.unit)}</span>
          <Button variant="outline" size="sm" disabled={!dirty || busy} onClick={() => view.reset(rule.key)} aria-label={view.labels.reset} title={view.labels.reset}>
            <RotateCcw className="size-4" aria-hidden="true" />
          </Button>
          <Button size="sm" loading={busy} disabled={!dirty} onClick={() => void view.save(rule)} aria-label={view.labels.save} title={view.labels.save}>
            <Save className="size-4" aria-hidden="true" />
          </Button>
        </div>
        {problem ? <p role="alert" className="text-label text-destructive">{problem}</p> : <p className="text-label text-muted-foreground">{view.labels.range(rule)}</p>}
      </div>
    </div>
  );
}
