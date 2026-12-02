import type { ReactNode } from 'react';
import { textTones } from '@mungini/theme/tones';
import { cn } from '../lib/cn';

type AttributeFieldFrameProps = {
  label: string;
  help?: string | null;
  error?: string;
  required?: boolean;
  grouped?: boolean;
  hideLabel?: boolean;
  className?: string;
  children: ReactNode;
};

const labelContent = (label: string, required: boolean | undefined) => (
  <span className="flex items-center gap-1">
    {label}
    {required ? <span aria-hidden="true">*</span> : null}
  </span>
);

export const AttributeFieldFrame = ({ label, help, error, required, grouped, hideLabel, className, children }: AttributeFieldFrameProps) => {
  const body = (
    <>
      {hideLabel ? null : labelContent(label, required)}
      {children}
      {help && !error ? <span className="text-label text-muted-foreground">{help}</span> : null}
      {error ? (
        <span role="alert" className={cn('animate-fade-in text-label', textTones.problem)}>
          {error}
        </span>
      ) : null}
    </>
  );
  const classes = cn('flex min-w-0 flex-col gap-1 text-label text-muted-foreground', className);
  if (grouped) {
    return (
      <div role="group" aria-label={label} className={classes}>
        {body}
      </div>
    );
  }
  return <label className={classes}>{body}</label>;
};
