import { Input } from '@mungini/ui-web';
import { useCityFormLabels } from '@/hooks/cities/useCityFormLabels';
import type { CityEditor } from '@/hooks/cities/useCityEditor';
import type { CityDraft } from '@/types/cities/cities';

type Props = { editor: CityEditor };

const fields: { name: 'lat' | 'lon' | 'south' | 'west' | 'north' | 'east'; label: string }[] = [
  { name: 'lat', label: 'latitude' },
  { name: 'lon', label: 'longitude' },
  { name: 'south', label: 'south' },
  { name: 'west', label: 'west' },
  { name: 'north', label: 'north' },
  { name: 'east', label: 'east' },
];

export default function CityMapFields({ editor }: Props) {
  const labels = useCityFormLabels(editor.draft.isEdit);
  const draft: CityDraft = editor.draft;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-label text-muted-foreground">{labels.f('mapHelp')}</p>
      <div className="grid grid-cols-2 gap-3">
        {fields.map((field) => (
          <label key={field.name} className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f(field.label)}
            <Input inputMode="decimal" value={draft[field.name]} onChange={(event) => editor.patch({ [field.name]: event.target.value })} aria-label={labels.f(field.label)} />
          </label>
        ))}
      </div>
    </div>
  );
}
