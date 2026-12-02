import { createContext } from 'react';
import type { CatalogCopy } from '@mungini/utils';

export const CatalogCopyContext = createContext<CatalogCopy | null>(null);
