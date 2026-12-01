'use client';

import { usePostEngagement } from '@/hooks/posts/usePostEngagement';

type Props = { offerId: string; city: string };

export default function PostEngagement({ offerId, city }: Props) {
  usePostEngagement(offerId, city);
  return null;
}
