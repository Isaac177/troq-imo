import type { ReactNode } from 'react';
import type { CatalogCopy } from '@mungini/utils';
import { CatalogCopyContext } from './CatalogCopyContext';

type CatalogCopyProviderProps = {
  copy: CatalogCopy;
  children: ReactNode;
};

export const CatalogCopyProvider = ({ copy, children }: CatalogCopyProviderProps) => (
  <CatalogCopyContext.Provider value={copy}>{children}</CatalogCopyContext.Provider>
);
