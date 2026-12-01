'use client';

import AvatarSection from '@/components/account/AvatarSection';
import AccountDataList from '@/components/account/AccountDataList';
import { ProfileForm } from '@/components/account/ProfileForm';
import type { AccountData } from '@/types/account/account';

type Props = { account: AccountData | null; refresh: () => Promise<void> };

export default function ProfileTab({ account, refresh }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <AvatarSection account={account} refresh={refresh} />
      <AccountDataList account={account} />
      <ProfileForm onSaved={refresh} />
    </div>
  );
}
