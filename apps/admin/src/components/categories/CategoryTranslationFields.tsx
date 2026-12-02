import { Input, SegmentedControl, Textarea } from '@mungini/ui-web';
import type { CategoryEditor } from '@/hooks/categories/useCategoryEditor';
import type { CategoryFormLabels } from '@/hooks/categories/useCategoryFormLabels';
import { emptyTranslation } from '@/utils/categories/categoryDraft';

type Props = { editor: CategoryEditor; labels: CategoryFormLabels };

export default function CategoryTranslationFields({ editor, labels }: Props) {
  const code = editor.activeLocale;
  const value = editor.draft.translations[code] ?? emptyTranslation();
  const change = (changes: Partial<typeof value>) => editor.patchTranslation(code, changes);
  return (
    <div className="flex flex-col gap-3">
      {editor.locales.length > 1 ? (
        <SegmentedControl
          items={editor.locales.map((locale) => ({ value: locale, label: locale.toUpperCase() }))}
          value={code}
          onChange={editor.setActiveLocale}
          ariaLabel={labels.language}
          size="sm"
        />
      ) : null}
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.name}
        <Input value={value.name} onChange={(event) => change({ name: event.target.value })} maxLength={80} aria-label={labels.name} disabled={editor.loading} />
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.shortName}
        <Input value={value.shortName} onChange={(event) => change({ shortName: event.target.value })} maxLength={40} aria-label={labels.shortName} disabled={editor.loading} />
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.description}
        <Textarea value={value.description} onChange={(event) => change({ description: event.target.value })} maxLength={500} aria-label={labels.description} disabled={editor.loading} />
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.seoTitle}
        <Input value={value.seoTitle} onChange={(event) => change({ seoTitle: event.target.value })} maxLength={70} aria-label={labels.seoTitle} disabled={editor.loading} />
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.seoDescription}
        <Textarea value={value.seoDescription} onChange={(event) => change({ seoDescription: event.target.value })} maxLength={160} aria-label={labels.seoDescription} disabled={editor.loading} />
      </label>
    </div>
  );
}
