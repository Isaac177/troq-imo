import { useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from '@mungini/i18n';
import { segmentFromCity } from '@/utils/posts/city';

export const useHeaderSearch = (city: string) => {
  const router = useRouter();
  const params = useSearchParams();
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestShell') as unknown as (key: string) => string;
  const [term, setTerm] = useState(params.get('q') ?? '');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const query = term.trim();
    router.push(`/${segmentFromCity(city)}/posts${query ? `?q=${encodeURIComponent(query)}` : ''}`);
  };

  return { term, setTerm, submit, labels: { placeholder: t('searchPlaceholder'), find: t('find') } };
};
