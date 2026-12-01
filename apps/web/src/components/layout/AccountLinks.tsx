'use client';

import Link from 'next/link';
import { LogIn, LogOut, Plus, User } from 'lucide-react';
import { Button } from '@mungini/ui-web';
import { NotificationsLink } from '@/components/notifications/NotificationsLink';

type Props = {
  status: string;
  name: string;
  ownerUrl: string;
  labels: { account: string; signIn: string; register: string; signOut: string; postListing: string };
  logout: () => void;
};

export default function AccountLinks({ status, name, ownerUrl, labels, logout }: Props) {
  return (
    <div className="flex items-center gap-1">
      {status === 'authenticated' ? (
        <>
          <NotificationsLink />
          <Button asChild variant="ghost" size="icon" aria-label={name || labels.account} title={name || labels.account} className="sm:w-auto sm:px-2">
            <Link href="/account">
              <User aria-hidden="true" />
              <span className="hidden max-w-[120px] truncate sm:inline">{name || labels.account}</span>
            </Link>
          </Button>
          <Button variant="ghost" size="icon" icon={<LogOut />} aria-label={labels.signOut} title={labels.signOut} onClick={logout} />
        </>
      ) : (
        <>
          <Button asChild variant="ghost" size="icon" aria-label={labels.signIn} title={labels.signIn} className="sm:w-auto sm:px-2">
            <Link href="/login">
              <LogIn aria-hidden="true" />
              <span className="hidden sm:inline">{labels.signIn}</span>
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex">
            <Link href="/register">{labels.register}</Link>
          </Button>
        </>
      )}
      {ownerUrl ? (
        <Button asChild variant="outline" size="sm" className="hidden md:inline-flex">
          <a href={ownerUrl}>
            <Plus aria-hidden="true" />
            {labels.postListing}
          </a>
        </Button>
      ) : null}
    </div>
  );
}
