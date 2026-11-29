import { useEffect, useState } from 'react';

const RESET_MS = 1800;

export const useCopy = (text: string) => {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), RESET_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);
  return {
    copied,
    copy: () => {
      void navigator.clipboard.writeText(text).then(() => setCopied(true)).catch(() => undefined);
    },
  };
};
