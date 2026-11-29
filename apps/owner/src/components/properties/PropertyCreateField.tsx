import type { ReactNode } from 'react';

type Props = { label: string; required?: boolean; error?: string | null; className?: string; children: ReactNode };

export default function PropertyCreateField({ label, required, error, className, children }: Props) {
  return (
    <label className={`flex flex-col gap-1 text-label text-muted-foreground ${className ?? ''}`}>
      <span>{label}{required ? <span className="text-destructive" aria-hidden="true"> *</span> : null}</span>
      {children}
      {error ? <span role="alert" className="text-destructive">{error}</span> : null}
    </label>
  );
}
