import { useEffect, useState } from 'react';
import { useUiCopy } from '../copy/useUiCopy';
import { cn } from '../lib/cn';

const RESET_MS = 1800;

export const useRecordNumber = (value: string) => {
  const { recordNumber } = useUiCopy();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), RESET_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = () => {
    void navigator.clipboard.writeText(value).then(() => setCopied(true)).catch(() => undefined);
  };

  const iconBase = 'col-start-1 row-start-1 size-4 transition-all duration-200 ease-in-out';

  return {
    label: recordNumber.label,
    buttonLabel: copied ? recordNumber.copied : recordNumber.copy,
    copy,
    copyIconClass: cn(iconBase, copied ? 'scale-0 opacity-0' : 'scale-100 opacity-100'),
    checkIconClass: cn(iconBase, 'text-success', copied ? 'scale-100 opacity-100' : 'scale-0 opacity-0'),
  };
};
