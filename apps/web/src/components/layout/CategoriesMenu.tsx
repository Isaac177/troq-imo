'use client';

import { LayoutGrid } from 'lucide-react';
import { Button, cn } from '@mungini/ui-web';
import CategoryColumn from '@/components/layout/CategoryColumn';
import { useCategoriesMenu } from '@/hooks/layout/useCategoriesMenu';
import type { CategoryItem } from '@/types/layout/header';

type Props = { categories: CategoryItem[]; city: string };

export default function CategoriesMenu({ categories, city }: Props) {
  const view = useCategoriesMenu(categories, city);

  return (
    <>
      <Button
        variant="primary"
        collapseLabel
        icon={<LayoutGrid />}
        aria-label={view.label}
        aria-expanded={view.open}
        title={view.label}
        className="shrink-0 max-sm:w-9 max-sm:px-0 md:h-10"
        onMouseEnter={view.show}
        onMouseLeave={view.hide}
        onClick={view.toggle}
      >
        {view.label}
      </Button>
      <div
        role="region"
        aria-label={view.label}
        aria-hidden={!view.open}
        onMouseEnter={view.show}
        onMouseLeave={view.hide}
        className={cn(
          'absolute inset-x-3 top-full z-40 max-h-[75vh] overflow-y-auto rounded-card border border-border bg-background p-4 shadow-lg transition-all duration-200 ease-in-out md:inset-x-6 md:p-6',
          view.open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0',
        )}
      >
        <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          {view.columns.map((branch) => (
            <CategoryColumn key={branch.item.code} branch={branch} href={view.href} onNavigate={view.close} />
          ))}
        </div>
      </div>
    </>
  );
}
