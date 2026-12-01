'use client';

import { useEffect, useRef } from 'react';
import { sendEngagement } from '@/services/posts/engagement.api';
import { deviceKind, markListing, markSeen, sessionId, trackingAllowed, visitorId } from '@/utils/posts/engagement';

const VISIBLE_MS = 500;

export const usePostImpression = (offerId: string, city: string) => {
  const target = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const node = target.current;
    if (node) markListing();
    if (!node || !trackingAllowed() || typeof IntersectionObserver === 'undefined') return undefined;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.some((entry) => entry.isIntersecting);
      if (!visible) {
        if (timer) clearTimeout(timer);
        timer = null;
        return;
      }
      if (timer) return;
      timer = setTimeout(() => {
        observer.disconnect();
        if (!markSeen(offerId)) return;
        sendEngagement(city, offerId, { visitorId: visitorId(), sessionId: sessionId(), device: deviceKind(), events: [{ eventType: 'IMPRESSION' }] });
      }, VISIBLE_MS);
    }, { threshold: 0.5 });
    observer.observe(node);
    return () => {
      if (timer) clearTimeout(timer);
      observer.disconnect();
    };
  }, [offerId, city]);

  return target;
};
