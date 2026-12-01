import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import type { AvatarUploaderLabels, PreparedImage } from '@mungini/ui-web';
import { removeAvatar, removeLogo, setAvatar, setLogo } from '@/services/profile/images.api';

type Copy = (key: string) => string;

export const useProfileImages = () => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'chat') as unknown as Copy;
  const { client, session, reload, can } = useSession();
  const owner = session?.owners?.[0];
  const name = [session?.user.firstName, session?.user.lastName].filter(Boolean).join(' ') || session?.user.email || '';

  const labels = (prefix: 'avatar' | 'logo'): AvatarUploaderLabels => ({
    change: t(`${prefix}.change`),
    remove: t(`${prefix}.remove`),
    hint: t(`${prefix}.hint`),
    unreadable: t('image.unreadable'),
    large: t('image.large'),
    failed: t('image.failed'),
  });

  return {
    avatar: {
      title: t('avatar.title'),
      name,
      src: session?.user.avatarUrl ?? null,
      labels: labels('avatar'),
      onUpload: async (image: PreparedImage) => {
        await setAvatar(client, image);
        await reload();
      },
      onRemove: async () => {
        await removeAvatar(client);
        await reload();
      },
    },
    logo:
      owner && can('owners.settings', owner.ownerId)
        ? {
            title: t('logo.title'),
            name: owner.displayName,
            src: owner.logoUrl ?? null,
            labels: labels('logo'),
            onUpload: async (image: PreparedImage) => {
              await setLogo(client, owner.ownerId, image);
              await reload();
            },
            onRemove: async () => {
              await removeLogo(client, owner.ownerId);
              await reload();
            },
          }
        : null,
  };
};
