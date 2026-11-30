import type { ReactNode } from 'react';
import AiFieldHint from '@/components/properties/AiFieldHint';

type Hint = { text: string; busy: boolean; onClick: () => void };
type Props = { label: string; required?: boolean; error?: string | null; className?: string; hint?: Hint | null; children: ReactNode };

export default function PropertyCreateField({ label, required, error, className, hint, children }: Props) {
  return (
    <div className={`flex flex-col gap-1 text-label text-muted-foreground ${className ?? ''}`}>
      <label className="flex flex-col gap-1">
        <span>{label}{required ? <span className="text-destructive" aria-hidden="true"> *</span> : null}</span>
        {children}
      </label>
      {error ? <span role="alert" className="text-destructive">{error}</span> : null}
      {hint ? <AiFieldHint text={hint.text} busy={hint.busy} onClick={hint.onClick} /> : null}
    </div>
  );
}
