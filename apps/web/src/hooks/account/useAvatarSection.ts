import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import type { AvatarUploaderLabels, PreparedImage } from '@mungini/ui-web';
import { removeAvatar, setAvatar } from '@/services/account/avatar.api';
import type { AccountData } from '@/types/account/account';

type Copy = (key: string) => string;

export const useAvatarSection = (account: AccountData | null, refresh: () => Promise<void>) => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestAccount') as unknown as Copy;
  const { client, session, reload } = useSession();
  const name = [account?.firstName, account?.lastName].filter(Boolean).join(' ') || account?.email || account?.phone || '';

  const sync = async () => {
    await reload();
    await refresh();
  };

  const labels: AvatarUploaderLabels = {
    change: t('photo.change'),
    remove: t('photo.remove'),
    hint: t('photo.hint'),
    unreadable: t('photo.unreadable'),
    large: t('photo.large'),
    failed: t('photo.failed'),
  };

  return {
    title: t('photo.title'),
    name,
    src: account?.avatarUrl ?? session?.user.avatarUrl ?? null,
    labels,
    onUpload: async (image: PreparedImage) => {
      await setAvatar(client, image);
      await sync();
    },
    onRemove: async () => {
      await removeAvatar(client);
      await sync();
    },
  };
};
