import { useMemo } from 'react';
import { useTranslation } from '@mungini/i18n';
import { createCatalogCopy } from '@mungini/ui-native';

type Translate = Parameters<typeof createCatalogCopy>[0]['attributes'];

export const useAppCatalogCopy = () => {
  const { i18n } = useTranslation();
  const { t: attributes } = useTranslation('attributes');
  const { t: priceModels } = useTranslation('priceModels');

  return useMemo(
    () => createCatalogCopy({ locale: i18n.language, attributes: attributes as unknown as Translate, priceModels: priceModels as unknown as Translate }),
    [i18n.language, attributes, priceModels],
  );
};
