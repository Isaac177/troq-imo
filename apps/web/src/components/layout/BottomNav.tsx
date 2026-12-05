'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import BottomNavItem from '@/components/layout/BottomNavItem';
import { useBottomNav } from '@/hooks/layout/useBottomNav';

export default function BottomNav({ city }: { city: string }) {
  const nav = useBottomNav(city);

  if (!nav.visible) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 rounded-t-3xl border-x border-t border-border bg-card px-3 pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="flex">
        {nav.tabs.start.map((tab) => <BottomNavItem key={tab.key} href={tab.href} label={tab.label} icon={tab.icon} active={tab.active} />)}
        <Link href={nav.post.href} aria-label={nav.post.label} className="flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-micro font-medium text-muted-foreground">
          <span className="-mt-6 flex size-14 items-center justify-center rounded-full border-4 border-card bg-primary text-primary-foreground transition-transform duration-200 ease-in-out active:scale-95">
            <Plus className="size-6" strokeWidth={2.4} aria-hidden="true" />
          </span>
          <span className="max-w-full truncate px-1">{nav.post.label}</span>
        </Link>
        {nav.tabs.end.map((tab) => <BottomNavItem key={tab.key} href={tab.href} label={tab.label} icon={tab.icon} active={tab.active} />)}
      </div>
    </nav>
  );
}
