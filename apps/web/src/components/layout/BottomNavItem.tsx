import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@mungini/ui-web';

type Props = { href: string; label: string; icon: LucideIcon; active: boolean };

export default function BottomNavItem({ href, label, icon: Icon, active }: Props) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn('flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-micro font-medium transition-colors duration-200 ease-in-out', active ? 'text-primary' : 'text-muted-foreground')}
    >
      <Icon className="size-5" strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
      <span className="max-w-full truncate px-1">{label}</span>
    </Link>
  );
}
