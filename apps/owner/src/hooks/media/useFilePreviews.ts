import { useEffect, useState } from 'react';

type Previewable = { key: string; file: File };

export const useFilePreviews = (items: Previewable[]) => {
  const [urls, setUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    setUrls((current) => {
      const next: Record<string, string> = {};
      for (const item of items) next[item.key] = current[item.key] ?? URL.createObjectURL(item.file);
      for (const [key, url] of Object.entries(current)) if (!next[key]) URL.revokeObjectURL(url);
      return next;
    });
  }, [items]);

  useEffect(() => () => {
    setUrls((current) => {
      for (const url of Object.values(current)) URL.revokeObjectURL(url);
      return {};
    });
  }, []);

  return (key: string) => urls[key] ?? null;
};
