'use client';

import Link from 'next/link';
import { LayoutGrid } from 'lucide-react';
import { Button, Popover } from '@mungini/ui-web';
import { useCategoriesMenu } from '@/hooks/layout/useCategoriesMenu';
import type { CategoryItem } from '@/types/layout/header';
import { iconByName } from '@/utils/icons/iconByName';

type Props = { categories: CategoryItem[]; city: string };

export default function CategoriesMenu({ categories, city }: Props) {
  const view = useCategoriesMenu(categories, city);

  return (
    <Popover
      open={view.open}
      onOpenChange={view.setOpen}
      className="w-[min(92vw,320px)]"
      trigger={
        <Button variant="primary" collapseLabel icon={<LayoutGrid />} aria-label={view.label} title={view.label} className="shrink-0 max-sm:w-9 max-sm:px-0">
          {view.label}
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        {view.groups.map((group) => (
          <div key={group.key} className="flex flex-col gap-1">
            <p className="px-2 text-label text-muted-foreground">{group.title}</p>
            {group.items.map((item) => {
              const Icon = iconByName(item.icon);
              return (
                <Link key={item.code} href={item.href} onClick={() => view.setOpen(false)} className="flex h-9 items-center gap-2 rounded-lg px-2 text-body transition-colors duration-200 ease-in-out hover:bg-muted">
                  <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </Popover>
  );
}
