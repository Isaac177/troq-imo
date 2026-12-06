import { useSidebarGroups } from '@/hooks/layout/useSidebarGroups';
import type { ModuleDefinition } from '@/types/modules/module';
import { SidebarGroup } from './SidebarGroup';
import { SidebarLink } from './SidebarLink';

type SidebarNavProps = {
  modules: ModuleDefinition[];
  label: (key: string) => string;
  activePath: string;
  counts?: Record<string, number>;
  onNavigate: () => void;
};

export const SidebarNav = ({ modules, label, activePath, counts = {}, onNavigate }: SidebarNavProps) => {
  const nav = useSidebarGroups(modules, activePath);
  return (
    <nav className="flex flex-col gap-1 px-3 py-4">
      {nav.entries.map((entry) =>
        entry.kind === 'link' ? (
          <SidebarLink key={entry.module.id} module={entry.module} label={label} count={counts[entry.module.id] ?? 0} onNavigate={onNavigate} />
        ) : (
          <SidebarGroup
            key={entry.group.id}
            group={entry.group}
            children={entry.children}
            open={nav.isOpen(entry)}
            active={entry.children.some(nav.isActive)}
            counts={counts}
            label={label}
            onToggle={() => nav.toggle(entry.group.id)}
            onNavigate={onNavigate}
          />
        ),
      )}
    </nav>
  );
};
