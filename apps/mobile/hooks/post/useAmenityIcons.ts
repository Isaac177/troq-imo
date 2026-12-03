import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { fetchAmenityIcons } from '@/services/post/amenityIcons.api';

export const useAmenityIcons = () => {
  const { client } = useSession();
  const { i18n } = useTranslation();
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [icons, setIcons] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    void fetchAmenityIcons(client, language)
      .then((result) => {
        if (active) setIcons(result);
      })
      .catch(() => {
        if (active) setIcons({});
      });
    return () => {
      active = false;
    };
  }, [client, language]);

  return (label: string) => icons[label.toLowerCase()] ?? null;
};
