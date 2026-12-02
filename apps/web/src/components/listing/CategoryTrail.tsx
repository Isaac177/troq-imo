import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

type Crumb = { code: string; name: string; href: string };
type Child = Crumb & { count: string };

type Props = { trail: Crumb[]; subcategories: Child[]; allLabel: string; allHref: string };

export default function CategoryTrail({ trail, subcategories, allLabel, allHref }: Props) {
  if (trail.length === 0) return null;
  return (
    <div className="flex flex-col gap-3">
      <nav aria-label={allLabel} className="flex flex-wrap items-center gap-1 text-label text-muted-foreground">
        <Link href={allHref} className="transition-colors duration-200 ease-in-out hover:text-foreground">{allLabel}</Link>
        {trail.map((crumb, index) => (
          <span key={crumb.code} className="flex items-center gap-1">
            <ChevronRight className="size-3.5" aria-hidden="true" />
            {index === trail.length - 1 ? <span aria-current="page" className="text-foreground">{crumb.name}</span> : <Link href={crumb.href} className="transition-colors duration-200 ease-in-out hover:text-foreground">{crumb.name}</Link>}
          </span>
        ))}
      </nav>
      {subcategories.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {subcategories.map((child) => (
            <li key={child.code}>
              <Link href={child.href} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-body transition-colors duration-200 ease-in-out hover:bg-accent">
                <span>{child.name}</span>
                <span className="text-label tabular-nums text-muted-foreground">{child.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
