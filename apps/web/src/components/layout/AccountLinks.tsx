'use client';

import Link from 'next/link';
import { LogIn, LogOut, Plus, User } from 'lucide-react';
import { Avatar, Button } from '@mungini/ui-web';
import MessagesLink from '@/components/messages/MessagesLink';
import NotificationBellMenu from '@/components/notifications/NotificationBellMenu';

type Props = {
  status: string;
  name: string;
  avatarUrl?: string | null;
  ownerUrl: string;
  labels: { account: string; signIn: string; register: string; signOut: string; postListing: string };
  logout: () => void;
  openLogin: () => void;
  openRegister: () => void;
};

export default function AccountLinks({ status, name, avatarUrl, ownerUrl, labels, logout, openLogin, openRegister }: Props) {
  return (
    <div className="flex items-center gap-1">
      {status === 'authenticated' ? (
        <>
          <MessagesLink />
          <NotificationBellMenu />
          <Button asChild variant="ghost" size="icon" aria-label={name || labels.account} title={name || labels.account} className="sm:w-auto sm:px-2">
            <Link href="/account">
              {avatarUrl ? <Avatar name={name || labels.account} src={avatarUrl} size="sm" /> : <User aria-hidden="true" />}
              <span className="hidden max-w-[120px] truncate sm:inline">{name || labels.account}</span>
            </Link>
          </Button>
          <Button variant="ghost" size="icon" icon={<LogOut />} aria-label={labels.signOut} title={labels.signOut} onClick={logout} />
        </>
      ) : (
        <>
          <Button variant="ghost" size="icon" aria-label={labels.signIn} title={labels.signIn} className="sm:w-auto sm:px-2" onClick={openLogin}>
            <LogIn aria-hidden="true" />
            <span className="hidden sm:inline">{labels.signIn}</span>
          </Button>
          <Button variant="ghost" size="sm" className="hidden md:inline-flex" onClick={openRegister}>
            {labels.register}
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
