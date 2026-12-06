import { cn, Num } from '@mungini/ui-web';
import type { TabGroup } from '@/types/detail/detail';

type Props = {
  groups: TabGroup[];
  group: string;
  section: string;
  counts: Record<string, number>;
  groupLabel: (key: string) => string;
  sectionLabel: (key: string) => string;
  onGroup: (key: string) => void;
  onSection: (key: string) => void;
};

const chip = (active: boolean) =>
  cn(
    'flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-body transition-colors duration-200 ease-in-out',
    active ? 'bg-accent font-semibold text-accent-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  );

export default function DetailTabs({ groups, group, section, counts, groupLabel, sectionLabel, onGroup, onSection }: Props) {
  const current = groups.find((item) => item.key === group);
  return (
    <div className="flex flex-col gap-2">
      <div className="-mx-1 flex gap-1 overflow-x-auto px-1" role="tablist">
        {groups.map((item) => (
          <button key={item.key} type="button" role="tab" aria-selected={item.key === group} className={chip(item.key === group)} onClick={() => onGroup(item.key)}>
            {groupLabel(item.key)}
          </button>
        ))}
      </div>
      {current && current.sections.length > 0 ? (
        <div className="-mx-1 flex gap-1 overflow-x-auto px-1" role="tablist">
          {current.sections.map((key) => (
            <button key={key} type="button" role="tab" aria-selected={key === section} className={chip(key === section)} onClick={() => onSection(key)}>
              {sectionLabel(key)}
              <span className="rounded-full bg-background px-1.5 text-micro tabular-nums text-muted-foreground"><Num value={counts[key] ?? 0} /></span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
