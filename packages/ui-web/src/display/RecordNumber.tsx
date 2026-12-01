'use client';

import { Check, Copy } from 'lucide-react';
import { Button } from '../button/Button';
import { useRecordNumber } from './useRecordNumber';

type RecordNumberProps = {
  value: string;
};

export const RecordNumber = ({ value }: RecordNumberProps) => {
  const { label, buttonLabel, copy, copyIconClass, checkIconClass } = useRecordNumber(value);
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className="sr-only">{label}</span>
      <span className="font-mono text-xs tabular-nums sm:text-sm text-foreground">{value}</span>
      <Button
        variant="ghost"
        size="iconLg"
        onClick={copy}
        aria-label={buttonLabel}
        title={buttonLabel}
        icon={
          <span className="grid place-items-center">
            <Copy className={copyIconClass} aria-hidden="true" />
            <Check className={checkIconClass} aria-hidden="true" />
          </span>
        }
      />
    </span>
  );
};
