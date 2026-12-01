import { socialUrls } from '@/env';
import type { SocialLink } from '@/types/social/social';

export const socials: SocialLink[] = [
  { key: 'facebook', name: 'Facebook', href: socialUrls.facebook || 'https://www.facebook.com', shapes: [{ kind: 'path', d: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z' }] },
  { key: 'instagram', name: 'Instagram', href: socialUrls.instagram || 'https://www.instagram.com', shapes: [{ kind: 'rect', x: 2.5, y: 2.5, width: 19, height: 19, rx: 5.5 }, { kind: 'circle', cx: 12, cy: 12, r: 4.2 }, { kind: 'circle', cx: 17.6, cy: 6.4, r: 1, fill: true }] },
  { key: 'x', name: 'X', href: socialUrls.x || 'https://x.com', shapes: [{ kind: 'path', d: 'M4 4l16 16' }, { kind: 'path', d: 'M20 4L4 20' }] },
  { key: 'youtube', name: 'YouTube', href: socialUrls.youtube || 'https://www.youtube.com', shapes: [{ kind: 'path', d: 'M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17' }, { kind: 'path', d: 'm10 15 5-3-5-3z' }] },
  { key: 'whatsapp', name: 'WhatsApp', href: socialUrls.whatsapp || 'https://www.whatsapp.com', shapes: [{ kind: 'path', d: 'M7.9 20A9 9 0 1 0 4 16.1L2 22Z' }, { kind: 'path', d: 'M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1' }] },
  { key: 'tiktok', name: 'TikTok', href: socialUrls.tiktok || 'https://www.tiktok.com', shapes: [{ kind: 'path', d: 'M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5' }] },
  { key: 'linkedin', name: 'LinkedIn', href: socialUrls.linkedin || 'https://www.linkedin.com', shapes: [{ kind: 'path', d: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z' }, { kind: 'rect', x: 2, y: 9, width: 4, height: 12, rx: 0.5 }, { kind: 'circle', cx: 4, cy: 4, r: 2 }] },
];
