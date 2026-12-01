'use client';

import { useEffect } from 'react';
import { sendEngagement } from '@/services/posts/engagement.api';
import type { EngagementEvent } from '@/types/posts/engagement';
import { deviceKind, sessionId, trackingAllowed, trafficSource, visitorId } from '@/utils/posts/engagement';

const HEARTBEAT_MS = 10000;
const PHOTO_SELECTOR = '[data-post-photo]';

export const usePostEngagement = (offerId: string, city: string) => {
  useEffect(() => {
    if (!trackingAllowed()) return undefined;
    const visitor = visitorId();
    const session = sessionId();
    const source = trafficSource();
    const device = deviceKind();
    const photos = new Set<Element>();
    let visibleSince: number | null = document.visibilityState === 'visible' ? performance.now() : null;
    let accumulated = 0;
    let depth = 0;
    let lastSent = '';
    let frame = 0;

    const dwell = () => Math.round(accumulated + (visibleSince === null ? 0 : performance.now() - visibleSince));

    const send = (events: EngagementEvent[]) => sendEngagement(city, offerId, { visitorId: visitor, sessionId: session, source, device, events });

    const flush = () => {
      const events: EngagementEvent[] = [{ eventType: 'DWELL', value: dwell() }, { eventType: 'SCROLL', value: depth }, { eventType: 'GALLERY', value: photos.size }];
      const signature = JSON.stringify(events);
      if (signature === lastSent) return;
      lastSent = signature;
      send(events);
    };

    const measure = () => {
      frame = 0;
      const height = document.documentElement.scrollHeight;
      if (height <= 0) return;
      depth = Math.max(depth, Math.min(100, Math.round(((window.scrollY + window.innerHeight) / height) * 100)));
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        if (visibleSince !== null) accumulated += performance.now() - visibleSince;
        visibleSince = null;
        flush();
      } else {
        visibleSince = performance.now();
      }
    };

    const observer = typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) photos.add(entry.target);
          });
        }, { threshold: 0.6 });
    document.querySelectorAll(PHOTO_SELECTOR).forEach((node) => observer?.observe(node));

    send([{ eventType: 'VIEW' }]);
    measure();
    const heartbeat = window.setInterval(() => {
      if (document.visibilityState === 'visible') flush();
    }, HEARTBEAT_MS);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flush);

    return () => {
      if (visibleSince !== null) accumulated += performance.now() - visibleSince;
      visibleSince = null;
      flush();
      window.clearInterval(heartbeat);
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flush);
      observer?.disconnect();
    };
  }, [offerId, city]);
};
