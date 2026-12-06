import { NavLink } from 'react-router-dom';
import { cn, Num } from '@mungini/ui-web';
import type { ModuleDefinition } from '@/types/modules/module';

type Props = { module: ModuleDefinition; label: (key: string) => string; count: number; nested?: boolean; onNavigate: () => void };

export const SidebarLink = ({ module, label, count, nested = false, onNavigate }: Props) => {
  const Icon = module.icon;
  return (
    <NavLink
      to={module.route}
      end={module.route === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'relative flex h-9 items-center gap-2 rounded-lg px-2 text-body transition-colors duration-200 ease-in-out',
          nested && 'pl-3',
          isActive ? 'bg-accent font-semibold text-accent-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive ? <span className="absolute left-0 h-5 w-0.5 rounded-full bg-primary" aria-hidden="true" /> : null}
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{label(module.labelKey)}</span>
          {count ? (
            <span className={cn('ml-auto min-w-5 rounded-full px-1.5 text-center text-micro font-semibold tabular-nums transition-colors duration-200 ease-in-out', isActive ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground')}>
              <Num value={count} />
            </span>
          ) : null}
        </>
      )}
    </NavLink>
  );
};
