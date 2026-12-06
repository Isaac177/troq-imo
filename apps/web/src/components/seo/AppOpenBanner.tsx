'use client';

import { Smartphone, X } from 'lucide-react';
import { Button } from '@mungini/ui-web';
import { useAppOpenBanner } from '@/hooks/seo/useAppOpenBanner';

export default function AppOpenBanner() {
  const banner = useAppOpenBanner();

  if (!banner.visible) return null;

  return (
    <aside className="flex items-center gap-3 border-b border-border bg-card px-3 py-2 transition-all duration-200 ease-in-out md:hidden">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-foreground">
        <Smartphone className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-label font-medium">{banner.labels.title}</p>
        <p className="truncate text-label text-muted-foreground">{banner.labels.description}</p>
      </div>
      <Button asChild size="sm" variant="primary">
        <a href={banner.href}>{banner.labels.open}</a>
      </Button>
      <Button size="icon" variant="ghost" aria-label={banner.labels.dismiss} title={banner.labels.dismiss} icon={<X />} onClick={banner.dismiss} />
    </aside>
  );
}
