import type { ReactNode } from 'react';
import { MediaUrlContext, type MediaUrlResolver } from './MediaUrlContext';

type MediaUrlProviderProps = {
  resolve: MediaUrlResolver;
  children: ReactNode;
};

export const MediaUrlProvider = ({ resolve, children }: MediaUrlProviderProps) => (
  <MediaUrlContext.Provider value={resolve}>{children}</MediaUrlContext.Provider>
);
