import { useEffect, useState } from 'react';
import type { AnalyticsFormat } from './useAnalyticsFormat';
import type { AnalyticsLoaders, Choice } from '../types/scope';

type Option = { value: string; label: string };

export const ALL_OPTION = 'all';

const options = (items: Choice[], allLabel: string, format: AnalyticsFormat): Option[] => [
  { value: ALL_OPTION, label: allLabel },
  ...items.map((item) => ({ value: item.id, label: format.pick(item.nameEn, item.nameFr) })),
];

export const useAnalyticsChoices = (loaders: AnalyticsLoaders | undefined, ownerId: string, format: AnalyticsFormat) => {
  const [owners, setOwners] = useState<Choice[]>([]);
  const [properties, setProperties] = useState<Choice[]>([]);
  const loadOwners = loaders?.owners;
  const loadProperties = loaders?.properties;

  useEffect(() => {
    if (!loadOwners) return undefined;
    let active = true;
    void loadOwners().then((items) => {
      if (active) setOwners(items);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [loadOwners]);

  useEffect(() => {
    if (!loadProperties || !ownerId) {
      setProperties([]);
      return undefined;
    }
    let active = true;
    void loadProperties(ownerId).then((items) => {
      if (active) setProperties(items);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [loadProperties, ownerId]);

  return {
    ownerOptions: options(owners, format.translate('allOwners'), format),
    propertyOptions: options(properties, format.translate('allProperties'), format),
  };
};
