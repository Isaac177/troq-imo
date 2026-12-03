import { createContext } from 'react';

export type MediaUrlResolver = (uri: string) => string;

export const MediaUrlContext = createContext<MediaUrlResolver>((uri) => uri);
