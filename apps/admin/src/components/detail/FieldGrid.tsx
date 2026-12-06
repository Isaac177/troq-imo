import type { ReactNode } from 'react';

export type Field = { label: string; value: ReactNode };

export default function FieldGrid({ fields }: { fields: Field[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-body md:grid-cols-3 lg:grid-cols-4">
      {fields.map((field) => (
        <div key={field.label} className="min-w-0">
          <dt className="text-label text-muted-foreground">{field.label}</dt>
          <dd className="truncate">{field.value === null || field.value === undefined || field.value === '' ? <span className="text-muted-foreground">-</span> : field.value}</dd>
        </div>
      ))}
    </dl>
  );
}
