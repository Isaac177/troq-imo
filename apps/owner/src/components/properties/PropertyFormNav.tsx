import { cn } from '@mungini/ui-web';
import { useActiveSection } from '@/hooks/layout/useActiveSection';

type Section = { key: string; label: string };

type Props = { sections: Section[] };

export default function PropertyFormNav({ sections }: Props) {
  const { isActive, jump } = useActiveSection(sections.map((section) => section.key));
  return (
    <nav aria-label="Form sections" className="-mx-1 overflow-x-auto p-1 lg:sticky lg:top-4 lg:mx-0 lg:overflow-visible lg:p-0">
      <ul className="flex w-max gap-1 lg:w-auto lg:flex-col">
        {sections.map((section) => {
          const active = isActive(section.key);
          return (
            <li key={section.key}>
              <a
                href={`#section-${section.key}`}
                onClick={jump(section.key)}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'inline-flex h-8 items-center whitespace-nowrap rounded-md px-2 text-label transition-colors duration-200 ease-in-out',
                  active ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {section.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
