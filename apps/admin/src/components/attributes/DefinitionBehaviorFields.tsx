import { Input, Select, Switch, Textarea } from '@mungini/ui-web';
import { useDefinitionLabels } from '@/hooks/attributes/useDefinitionLabels';
import type { DefinitionEditor } from '@/hooks/attributes/useDefinitionEditor';
import { filterModesFor } from '@/utils/attributes/definitionDraft';

type Props = { editor: DefinitionEditor };

const SWITCHES = ['sortable', 'sensitive', 'fact'] as const;

export default function DefinitionBehaviorFields({ editor }: Props) {
  const labels = useDefinitionLabels();
  const draft = editor.draft;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.f('filterable')}
          <Select
            options={filterModesFor(draft.valueType).map((mode) => ({ value: mode, label: labels.filter(mode) }))}
            value={draft.filterable}
            onValueChange={(value) => editor.patch({ filterable: value })}
            ariaLabel={labels.f('filterable')}
          />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.f('searchableWeight')}
          <Input type="number" min={0} max={10} step={1} value={draft.searchableWeight} onChange={(event) => editor.patch({ searchableWeight: event.target.value })} aria-label={labels.f('searchableWeight')} />
          <span className="text-label">{labels.f('searchableWeightHelp')}</span>
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.f('position')}
          <Input type="number" min={0} step={1} value={draft.position} onChange={(event) => editor.patch({ position: event.target.value })} aria-label={labels.f('position')} />
        </label>
        {editor.isEdit ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('status')}
            <Select
              options={[{ value: 'ACTIVE', label: labels.status('ACTIVE') }, { value: 'RETIRED', label: labels.status('RETIRED') }]}
              value={draft.status}
              onValueChange={(value) => editor.patch({ status: value === 'RETIRED' ? 'RETIRED' : 'ACTIVE' })}
              ariaLabel={labels.f('status')}
            />
          </label>
        ) : null}
      </div>
      {SWITCHES.map((name) => (
        <div key={name} className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-body">{labels.f(name)}</p>
            <p className="text-label text-muted-foreground">{labels.f(`${name}Help`)}</p>
          </div>
          <Switch checked={draft[name]} onCheckedChange={(value) => editor.patch({ [name]: value })} ariaLabel={labels.f(name)} />
        </div>
      ))}
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.f('aiHint')}
        <Textarea value={draft.aiHint} onChange={(event) => editor.patch({ aiHint: event.target.value })} maxLength={600} aria-label={labels.f('aiHint')} />
        <span className="text-label">{labels.f('aiHintHelp')}</span>
      </label>
    </div>
  );
}
