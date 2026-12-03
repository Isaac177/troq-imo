import { useCallback, useEffect, useState } from 'react';
import { setStringAsync } from 'expo-clipboard';
import { useTranslation } from '@mungini/i18n';
import { haptic } from '@mungini/ui-native';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import { useHostLabels } from '@/hooks/host/useHostLabels';
import type { HostPost } from '@/types/host/posts';

export const usePostHeader = (post: HostPost) => {
  const labels = useHostLabels();
  const posts = useNamespaceCopy('ownerPosts');
  const assistant = useNamespaceCopy('ownerAssistant');
  const { t } = useTranslation('mobileHost');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = useCallback(async () => {
    await setStringAsync(post.recordNumber);
    void haptic.confirm();
    setCopied(true);
  }, [post.recordNumber]);

  return {
    number: post.recordNumber,
    status: labels.status(post.status),
    kind: labels.kind(post.listingType),
    copied,
    copy,
    labels: { copy: copied ? t('detail.copied') : t('detail.copy'), askAi: assistant('askAi'), edit: posts('edit'), preview: t('detail.preview') },
  };
};

export type PostHeaderView = ReturnType<typeof usePostHeader>;
