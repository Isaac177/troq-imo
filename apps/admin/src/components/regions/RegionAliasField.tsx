import { Plus, X } from 'lucide-react';
import { Button, Input } from '@mungini/ui-web';
import { useRegionFormLabels } from '@/hooks/regions/useRegionFormLabels';
import type { RegionEditor } from '@/hooks/regions/useRegionEditor';

type Props = { editor: RegionEditor };

export default function RegionAliasField({ editor }: Props) {
  const labels = useRegionFormLabels(editor.isEdit);
  const draft = editor.draft;
  return (
    <div className="flex flex-col gap-2 text-label text-muted-foreground">
      <span>{labels.f('aliases')}</span>
      <div className="flex gap-2">
        <Input
          value={draft.aliasInput}
          onChange={(event) => editor.patch({ aliasInput: event.target.value })}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            editor.addAlias();
          }}
          maxLength={120}
          placeholder={labels.f('aliasPlaceholder')}
          aria-label={labels.f('aliases')}
        />
        <Button variant="outline" icon={<Plus />} collapseLabel aria-label={labels.f('addAlias')} title={labels.f('addAlias')} disabled={!draft.aliasInput.trim()} onClick={editor.addAlias}>{labels.f('addAlias')}</Button>
      </div>
      <span className="text-label">{labels.f('aliasesHelp')}</span>
      {draft.aliases.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {draft.aliases.map((alias) => (
            <li key={alias} className="flex items-center gap-1 rounded-md bg-muted py-1 pl-2 pr-1 text-body text-foreground transition-colors duration-200 ease-in-out">
              <span>{alias}</span>
              <button type="button" onClick={() => editor.removeAlias(alias)} aria-label={`${labels.f('removeAlias')} ${alias}`} className="rounded p-0.5 text-muted-foreground transition-colors duration-200 ease-in-out hover:text-foreground">
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
