import type { ReactNode } from 'react';
import { CatalogCopyProvider } from '@mungini/ui-native';
import { useAppCatalogCopy } from '@/hooks/copy/useAppCatalogCopy';

export default function AppCatalogCopy({ children }: { children: ReactNode }) {
  const copy = useAppCatalogCopy();
  return <CatalogCopyProvider copy={copy}>{children}</CatalogCopyProvider>;
}
