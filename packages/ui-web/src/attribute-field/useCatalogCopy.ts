import { useContext } from 'react';
import type { CatalogCopy } from '@mungini/utils';
import { CatalogCopyContext } from './CatalogCopyContext';

export const useCatalogCopy = (): CatalogCopy => {
  const copy = useContext(CatalogCopyContext);
  if (!copy) throw new Error('CatalogCopyProvider is missing above this component');
  return copy;
};
