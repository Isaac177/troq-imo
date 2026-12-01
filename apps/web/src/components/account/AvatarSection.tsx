'use client';

import { AvatarUploader, Section } from '@mungini/ui-web';
import { useAvatarSection } from '@/hooks/account/useAvatarSection';
import type { AccountData } from '@/types/account/account';

type Props = { account: AccountData | null; refresh: () => Promise<void> };

export default function AvatarSection({ account, refresh }: Props) {
  const view = useAvatarSection(account, refresh);

  return (
    <Section title={view.title}>
      <AvatarUploader name={view.name} src={view.src} labels={view.labels} onUpload={view.onUpload} onRemove={view.onRemove} />
    </Section>
  );
}
