import { useTranslation } from '@mungini/i18n';
import { defaultMaxPhotos, usePostPhotos } from '@/hooks/host/usePostPhotos';
import { usePostDetails } from '@/hooks/host/post/usePostDetails';
import { usePostHeader } from '@/hooks/host/post/usePostHeader';
import { usePostThreads } from '@/hooks/host/post/usePostThreads';
import { canEdit } from '@/utils/host/postActions';
import type { HostPost } from '@/types/host/posts';

type Props = { ownerId: string; post: HostPost; onChanged: () => Promise<void> };

export const usePostDetailTab = ({ ownerId, post, onChanged }: Props) => {
  const { t } = useTranslation('mobileHost');
  const details = usePostDetails(post);
  const header = usePostHeader(post);
  const threads = usePostThreads(ownerId, post.id);
  const photos = usePostPhotos({
    ownerId,
    target: { listingId: post.id, version: post.version },
    min: details.photoRules?.min ?? 0,
    max: details.photoRules?.max ?? defaultMaxPhotos,
    onChanged,
  });

  return { t, details, header, threads, photos, editable: canEdit(post.status) };
};

export type PostDetailTabView = ReturnType<typeof usePostDetailTab>;
