import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { toast } from '@mungini/ui-web';
import { siteUrl } from '@/env';
import { sendEngagement } from '@/services/posts/engagement.api';
import { deviceKind, sessionId, trackingAllowed, visitorId } from '@/utils/posts/engagement';

export const usePostShare = (offerId: string, city: string, path: string, title: string) => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestPost') as unknown as (key: string) => string;
  const [open, setOpen] = useState(false);

  const link = () => `${siteUrl}${path}?ref=share`;

  const track = () => {
    if (trackingAllowed()) sendEngagement(city, offerId, { visitorId: visitorId(), sessionId: sessionId(), device: deviceKind(), events: [{ eventType: 'SHARE' }] });
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url: link() });
      track();
    } catch {
      return;
    }
  };

  const onOpenChange = (next: boolean) => {
    if (next && typeof navigator.share === 'function') {
      void nativeShare();
      return;
    }
    setOpen(next);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link());
      toast({ title: t('linkCopied'), tone: 'success' });
      track();
    } catch {
      toast({ title: t('actionFailed'), tone: 'danger' });
    }
    setOpen(false);
  };

  const targets = () => {
    const url = encodeURIComponent(link());
    const text = encodeURIComponent(`${title} ${link()}`);
    return {
      whatsapp: `https://wa.me/?text=${text}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      x: `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${url}`,
      email: `mailto:?subject=${encodeURIComponent(title)}&body=${text}`,
    };
  };

  return {
    open,
    onOpenChange,
    copy,
    targets,
    track,
    labels: { share: t('share'), copy: t('copyLink'), whatsapp: t('shareWhatsapp'), facebook: t('shareFacebook'), x: t('shareX'), email: t('shareEmail') },
  };
};
