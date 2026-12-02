import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

type Crumb = { code: string; name: string; href: string };

type Props = { trail: Crumb[]; allLabel: string; allHref: string };

export default function CategoryTrail({ trail, allLabel, allHref }: Props) {
  if (trail.length === 0) return null;
  return (
    <nav aria-label={allLabel} className="flex flex-wrap items-center gap-1 text-label text-muted-foreground">
      <Link href={allHref} className="transition-colors duration-200 ease-in-out hover:text-foreground">{allLabel}</Link>
      {trail.map((crumb, index) => (
        <span key={crumb.code} className="flex items-center gap-1">
          <ChevronRight className="size-3.5" aria-hidden="true" />
          {index === trail.length - 1 ? <span aria-current="page" className="text-foreground">{crumb.name}</span> : <Link href={crumb.href} className="transition-colors duration-200 ease-in-out hover:text-foreground">{crumb.name}</Link>}
        </span>
      ))}
    </nav>
  );
}
