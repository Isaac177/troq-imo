import Link from 'next/link';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { useCategoryTiles } from '@/hooks/layout/useCategoryTiles';
import type { CategoryItem } from '@/types/layout/header';

type Props = { items: CategoryItem[]; city: string };

export default function CategoryTiles({ items, city }: Props) {
  const { rows, fill } = useCategoryTiles(items, city);

  return (
    <nav className="stagger-in -mx-3 flex flex-col gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:mx-0 sm:overflow-visible sm:px-0 sm:pb-0 md:gap-3">
      {rows.map((row) => (
        <div key={row[0]?.item.code} className="flex w-max min-w-full gap-2 sm:w-full md:gap-3">
          {row.map(({ item, href, Icon, weight }) => (
            <Link
              key={item.code}
              href={href}
              style={{ flexGrow: fill ? weight : 0 }}
              className="group relative flex h-[64px] shrink-0 items-center justify-between gap-2 overflow-hidden rounded-card bg-muted py-2 pl-3 pr-1 transition-colors duration-200 ease-in-out hover:bg-accent sm:basis-0 md:h-[84px] md:gap-3 md:pl-4 md:pr-2"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_92%,hsl(var(--primary)/0.28),hsl(var(--primary)/0.08)_42%,transparent_72%)] opacity-80 transition-opacity duration-300 ease-in-out group-hover:opacity-100"
              />
              <span className={cn(textTones.identity, 'relative z-10 text-body font-medium')}>{item.name}</span>
              {item.imageUrl ? (
                <img src={item.imageUrl} alt="" loading="lazy" className="pointer-events-none relative size-[52px] shrink-0 translate-y-1.5 object-contain transition-transform duration-300 ease-in-out group-hover:scale-110 md:size-[68px]" />
              ) : (
                <Icon aria-hidden="true" className="pointer-events-none relative size-[48px] shrink-0 translate-y-1.5 -rotate-[14deg] text-primary/70 transition-transform duration-300 ease-in-out group-hover:-rotate-[8deg] group-hover:scale-110 md:size-[60px]" />
              )}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
