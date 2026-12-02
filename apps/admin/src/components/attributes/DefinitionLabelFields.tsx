import { Input, SegmentedControl, Textarea } from '@mungini/ui-web';
import { useDefinitionLabels } from '@/hooks/attributes/useDefinitionLabels';
import type { DefinitionEditor } from '@/hooks/attributes/useDefinitionEditor';

type Props = { editor: DefinitionEditor };

export default function DefinitionLabelFields({ editor }: Props) {
  const labels = useDefinitionLabels();
  const code = editor.activeLocale;
  const value = editor.draft.translations[code] ?? { label: '', help: '' };
  return (
    <div className="flex flex-col gap-3">
      {editor.locales.length > 1 ? (
        <SegmentedControl items={editor.locales.map((locale) => ({ value: locale, label: locale.toUpperCase() }))} value={code} onChange={editor.setActiveLocale} ariaLabel={labels.f('language')} size="sm" />
      ) : null}
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.f('label')}
        <Input value={value.label} onChange={(event) => editor.patchLabel(code, { label: event.target.value })} maxLength={120} aria-label={labels.f('label')} disabled={editor.loading} />
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.f('help')}
        <Textarea value={value.help} onChange={(event) => editor.patchLabel(code, { help: event.target.value })} maxLength={300} aria-label={labels.f('help')} disabled={editor.loading} />
      </label>
    </div>
  );
}
