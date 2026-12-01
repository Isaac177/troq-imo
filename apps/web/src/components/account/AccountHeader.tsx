'use client';

import Link from 'next/link';
import { Bell, Heart, LogOut, Plane } from 'lucide-react';
import { Avatar, Button } from '@mungini/ui-web';

type Props = {
  name: string;
  avatarUrl?: string | null;
  contact: string;
  since: string;
  sinceLabel: string;
  signOutLabel: string;
  signOut: () => void;
  links: { href: string; label: string }[];
};

const icons = [Heart, Plane, Bell];

export default function AccountHeader({ name, avatarUrl, contact, since, sinceLabel, signOutLabel, signOut, links }: Props) {
  return (
    <header className="flex flex-col gap-4 rounded-card bg-muted p-4 md:flex-row md:items-center md:justify-between md:p-6">
      <div className="flex min-w-0 items-center gap-3 md:gap-4">
        <Avatar name={name} src={avatarUrl} className="size-14 text-title md:size-16" />
        <div className="flex min-w-0 flex-col">
          <h1 className="truncate text-title font-bold md:text-[22px]">{name}</h1>
          {contact && contact !== name ? <p className="truncate text-body text-muted-foreground">{contact}</p> : null}
          {since ? <p className="text-label text-muted-foreground">{sinceLabel} {since}</p> : null}
        </div>
      </div>
      <nav className="flex flex-wrap items-center gap-2">
        {links.map((link, index) => {
          const Icon = icons[index] ?? Heart;
          return (
            <Button key={link.href} asChild variant="outline" size="sm">
              <Link href={link.href}>
                <Icon aria-hidden="true" />
                {link.label}
              </Link>
            </Button>
          );
        })}
        <Button variant="ghostDanger" size="sm" collapseLabel icon={<LogOut />} aria-label={signOutLabel} title={signOutLabel} onClick={signOut}>
          {signOutLabel}
        </Button>
      </nav>
    </header>
  );
}
