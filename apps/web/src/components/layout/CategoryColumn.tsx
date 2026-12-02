import Link from 'next/link';
import CategoryIcon from '@/components/layout/CategoryIcon';
import type { CategoryBranch } from '@/utils/layout/categories';
import type { CategoryItem } from '@/types/layout/header';

type Props = { branch: CategoryBranch; href: (item: CategoryItem) => string; onNavigate: () => void };

export default function CategoryColumn({ branch, href, onNavigate }: Props) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Link href={href(branch.item)} onClick={onNavigate} className="flex h-9 items-center gap-2 rounded-lg px-2 text-body font-semibold transition-colors duration-200 ease-in-out hover:bg-muted">
        <CategoryIcon item={branch.item} className="size-5 shrink-0" />
        <span className="truncate">{branch.item.name}</span>
      </Link>
      {branch.children.map((child) => (
        <div key={child.item.code} className="flex flex-col">
          <Link href={href(child.item)} onClick={onNavigate} className="flex h-8 items-center gap-2 rounded-lg px-2 text-body transition-colors duration-200 ease-in-out hover:bg-muted">
            <CategoryIcon item={child.item} className="size-4 shrink-0" />
            <span className="truncate">{child.item.name}</span>
          </Link>
          {child.children.map((leaf) => (
            <Link key={leaf.item.code} href={href(leaf.item)} onClick={onNavigate} className="flex h-7 items-center rounded-lg pl-8 pr-2 text-label text-muted-foreground transition-colors duration-200 ease-in-out hover:bg-muted hover:text-foreground">
              <span className="truncate">{leaf.item.name}</span>
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}
