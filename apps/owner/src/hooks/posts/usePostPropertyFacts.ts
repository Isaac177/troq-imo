import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { getProperty } from '@/services/properties/propertyDetail.api';
import { listAmenities, type PropertyView } from '@/services/properties/properties.api';

export type PostPropertyExtras = PropertyView & {
  furnishedState?: string | null;
  parkingSpaces?: number | null;
  availableFrom?: string | null;
  depositMonths?: number | null;
  minimumLeaseMonths?: number | null;
};

export const usePostPropertyFacts = (propertyId: string | null | undefined, language: string) => {
  const { client } = useSession();
  const [property, setProperty] = useState<PostPropertyExtras | null>(null);
  const [amenityNames, setAmenityNames] = useState<Record<string, string>>({});
  const [amenityIcons, setAmenityIcons] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    if (propertyId) {
      void getProperty(client, propertyId).then((result) => { if (active) setProperty(result.data); }).catch(() => undefined);
    } else {
      setProperty(null);
    }
    void listAmenities(client, language).then((result) => {
      if (!active) return;
      const items = result.data ?? [];
      setAmenityNames(Object.fromEntries(items.map((item) => [item.code, item.name])));
      setAmenityIcons(Object.fromEntries(items.map((item) => [item.code, item.icon])));
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, propertyId, language]);

  return { property, amenityNames, amenityIcons };
};
