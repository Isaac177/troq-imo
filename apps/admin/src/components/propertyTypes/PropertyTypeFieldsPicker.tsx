import { Checkbox } from '@mungini/ui-web';
import { usePropertyTypeFormLabels } from '@/hooks/propertyTypes/usePropertyTypeFormLabels';
import type { PropertyTypeEditor } from '@/hooks/propertyTypes/usePropertyTypeEditor';

type Props = { editor: PropertyTypeEditor };

export default function PropertyTypeFieldsPicker({ editor }: Props) {
  const labels = usePropertyTypeFormLabels(editor.isEdit);
  const draft = editor.draft;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-label text-muted-foreground">{labels.f('fields')}</span>
        <span className="text-label text-muted-foreground">{labels.fieldsCount(draft.fields.length)}</span>
      </div>
      <p className="text-label text-muted-foreground">{labels.f('fieldsHelp')}</p>
      <ul className="flex flex-col divide-y divide-border rounded-lg bg-muted/40">
        {labels.fieldRows.map((row) => {
          const shown = draft.fields.includes(row.field);
          return (
            <li key={row.field} className="flex items-center justify-between gap-3 px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <Checkbox checked={shown} onCheckedChange={() => editor.toggleField(row.field)} ariaLabel={row.label} />
                <span className="truncate text-body">{row.label}</span>
              </div>
              <div className={`flex shrink-0 items-center gap-2 transition-opacity duration-200 ease-in-out ${shown ? 'opacity-100' : 'opacity-40'}`}>
                <span className="text-label text-muted-foreground">{labels.f('required')}</span>
                <Checkbox checked={draft.requiredFields.includes(row.field)} disabled={!shown} onCheckedChange={() => editor.toggleRequired(row.field)} ariaLabel={`${row.label} ${labels.f('required')}`} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
