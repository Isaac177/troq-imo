'use client';

import { usePostImpression } from '@/hooks/posts/usePostImpression';

type Props = { offerId: string; city: string };

export default function PostImpression({ offerId, city }: Props) {
  const target = usePostImpression(offerId, city);
  return <span ref={target} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
}
