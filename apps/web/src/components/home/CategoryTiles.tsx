import Link from 'next/link';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { CategoryItem } from '@/types/layout/header';
import { categoryHref, categoryImage } from '@/utils/layout/categories';
import { segmentFromCity } from '@/utils/posts/city';

type Props = { categories: CategoryItem[]; city: string };

export default function CategoryTiles({ categories, city }: Props) {
  const segment = segmentFromCity(city);

  return (
    <nav className="stagger-in smooth-grid -mx-3 flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 md:gap-3 lg:grid-cols-5">
      {categories.map((item) => (
        <Link
          key={`${item.param}-${item.code}`}
          href={categoryHref(segment, item)}
          className="group relative flex h-[84px] w-[150px] shrink-0 items-start overflow-hidden rounded-card bg-muted p-3 transition-colors duration-200 ease-in-out hover:bg-accent sm:w-auto md:h-[116px] md:p-4"
        >
          <span className={cn(textTones.identity, 'relative z-10 max-w-[62%] text-body font-medium')}>{item.name}</span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_92%,hsl(var(--primary)/0.28),hsl(var(--primary)/0.08)_42%,transparent_72%)] opacity-80 transition-opacity duration-300 ease-in-out group-hover:opacity-100"
          />
          <img
            src={categoryImage(item.code)}
            alt=""
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute -bottom-2 -right-3 size-[88px] origin-bottom-right -rotate-[14deg] object-contain transition-transform duration-300 ease-in-out group-hover:-rotate-[8deg] group-hover:scale-110 md:-bottom-3 md:-right-4 md:size-[128px]"
          />
        </Link>
      ))}
    </nav>
  );
}
