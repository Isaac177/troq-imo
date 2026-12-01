import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from '@mungini/i18n';
import { cityFromSegment, segmentFromCity } from '@/utils/posts/city';

export const useHeaderSearch = (city: string) => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestShell') as unknown as (key: string) => string;
  const current = params.get('q') ?? '';
  const [term, setTerm] = useState(current);

  useEffect(() => {
    setTerm(current);
  }, [current]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const query = term.trim();
    const parts = pathname.split('/').filter(Boolean);
    const onListing = parts.length === 2 && cityFromSegment(parts[0] ?? '') !== null;
    const next = new URLSearchParams(onListing ? params.toString() : '');
    if (query) next.set('q', query);
    else next.delete('q');
    next.delete('page');
    const text = next.toString().replace(/%2C/gi, ',');
    const target = onListing ? pathname : `/${segmentFromCity(city)}/posts`;
    router.push(text ? `${target}?${text}` : target);
  };

  return { term, setTerm, submit, labels: { placeholder: t('searchPlaceholder'), find: t('find') } };
};
