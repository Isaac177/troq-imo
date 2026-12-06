import { ChevronDown } from 'lucide-react';
import { cn, Num } from '@mungini/ui-web';
import type { NavGroup } from '@/modules/navGroups';
import type { ModuleDefinition } from '@/types/modules/module';
import { SidebarLink } from './SidebarLink';

type Props = {
  group: NavGroup;
  children: ModuleDefinition[];
  open: boolean;
  active: boolean;
  counts: Record<string, number>;
  label: (key: string) => string;
  onToggle: () => void;
  onNavigate: () => void;
};

export const SidebarGroup = ({ group, children, open, active, counts, label, onToggle, onNavigate }: Props) => {
  const Icon = group.icon;
  const total = children.reduce((sum, module) => sum + (counts[module.id] ?? 0), 0);
  return (
    <div className="flex flex-col gap-0.5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn('flex h-9 items-center gap-2 rounded-lg px-2 text-body transition-colors duration-200 ease-in-out hover:bg-muted', active ? 'font-semibold text-foreground' : 'text-muted-foreground hover:text-foreground')}
      >
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        <span className="truncate">{label(group.labelKey)}</span>
        {!open && total ? <span className="ml-auto rounded-full bg-background px-1.5 text-micro font-semibold tabular-nums text-muted-foreground"><Num value={total} /></span> : null}
        <ChevronDown className={cn('size-4 shrink-0 transition-transform duration-200 ease-in-out', open ? 'rotate-180' : '', !open && total ? '' : 'ml-auto')} aria-hidden="true" />
      </button>
      <div className={cn('grid transition-[grid-template-rows] duration-200 ease-in-out', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden">
          <div className="flex flex-col gap-0.5 border-l border-border pl-2 ml-4">
            {children.map((module) => (
              <SidebarLink key={module.id} module={module} label={label} count={counts[module.id] ?? 0} nested onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
