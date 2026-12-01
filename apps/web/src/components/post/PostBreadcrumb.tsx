import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

type Crumb = { label: string; href?: string };
type Props = { label: string; items: Crumb[] };

export default function PostBreadcrumb({ label, items }: Props) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-label text-muted-foreground md:text-body">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} aria-current={last ? 'page' : undefined} className="flex min-w-0 items-center gap-1">
              {item.href && !last ? (
                <Link href={item.href} className="transition-colors duration-200 ease-in-out hover:text-foreground">
                  {item.label}
                </Link>
              ) : (
                <span className="max-w-[220px] truncate font-medium text-foreground md:max-w-[420px]">{item.label}</span>
              )}
              {last ? null : <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
