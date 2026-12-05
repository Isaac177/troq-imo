'use client';

import SignInPrompt from '@/components/auth/SignInPrompt';
import { UnderlineTabs, FadeIn } from '@mungini/ui-web';
import AccountPreferences from '@/components/account/AccountPreferences';
import AccountHeader from '@/components/account/AccountHeader';
import FollowingTab from '@/components/account/FollowingTab';
import { Invitations } from '@/components/account/Invitations';
import NotificationsTab from '@/components/account/NotificationsTab';
import PrivacyTab from '@/components/account/PrivacyTab';
import ProfileTab from '@/components/account/ProfileTab';
import SecurityTab from '@/components/account/SecurityTab';
import { useAccountView } from '@/hooks/account/useAccountView';

export default function AccountView({ languages }: { languages: string[] }) {
  const view = useAccountView();

  if (view.status === 'loading') {
    return <main className="mx-auto w-full max-w-4xl px-3 py-8 text-body text-muted-foreground md:px-6">{view.labels.loading}</main>;
  }

  if (view.status !== 'authenticated' || !view.session) {
    return (
      <main className="mx-auto flex w-full max-w-[420px] flex-col gap-3 px-3 py-8 md:px-6">
        <AccountPreferences languages={languages} />
        <SignInPrompt kind="account" auto />
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-3 pb-12 pt-4 md:gap-6 md:px-6 md:pt-6">
      <AccountPreferences languages={languages} />
      <AccountHeader
        name={view.name}
        avatarUrl={view.avatarUrl}
        contact={view.contact}
        since={view.since}
        sinceLabel={view.labels.memberSince}
        signOutLabel={view.labels.signOut}
        signOut={() => void view.signOut()}
        links={[
          { href: '/favorites', label: view.labels.favorites },
          { href: '/trips', label: view.labels.trips },
          { href: '/notifications', label: view.labels.notifications },
        ]}
      />
      <UnderlineTabs items={view.tabs} value={view.tab} onChange={view.setTab} ariaLabel={view.labels.tabs} />
      <FadeIn swapKey={view.tab}>
        {view.tab === 'profile' ? <ProfileTab account={view.account} refresh={view.refresh} /> : null}
        {view.tab === 'security' ? <SecurityTab /> : null}
        {view.tab === 'following' ? <FollowingTab refresh={view.refresh} /> : null}
        {view.tab === 'invitations' ? <Invitations /> : null}
        {view.tab === 'notifications' ? <NotificationsTab /> : null}
        {view.tab === 'privacy' ? <PrivacyTab account={view.account} /> : null}
      </FadeIn>
    </main>
  );
}
