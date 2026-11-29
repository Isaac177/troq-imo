import { useMemo } from 'react';
import { parseMarkdown } from '@/utils/assistant/markdown';

export const useMarkdown = (source: string) => useMemo(() => parseMarkdown(source), [source]);
