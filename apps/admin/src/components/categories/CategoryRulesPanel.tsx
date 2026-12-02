import { Button } from '@mungini/ui-web';
import CategoryRuleRow from './CategoryRuleRow';
import { useCategoryRuleLabels } from '@/hooks/categories/useCategoryRuleLabels';
import { useCategoryRules } from '@/hooks/categories/useCategoryRules';
import type { AdminCategoryDetail } from '@/types/categories/categories';
import { RULE_FIELDS } from '@/types/categories/rules';

type Props = { detail: AdminCategoryDetail; onSaved: () => Promise<void> };

export default function CategoryRulesPanel({ detail, onSaved }: Props) {
  const editor = useCategoryRules({ detail, onSaved });
  const labels = useCategoryRuleLabels();
  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-2">
      <div>
        <h2 className="text-title font-semibold">{labels.title}</h2>
        <p className="text-label text-muted-foreground">{editor.root ? labels.rootNote : labels.subtitle}</p>
      </div>
      <div className="flex flex-col divide-y divide-border">
        {RULE_FIELDS.map((field) => <CategoryRuleRow key={field.name} field={field} editor={editor} />)}
      </div>
      {editor.error ? <p role="alert" className="text-label text-destructive">{editor.error}</p> : null}
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" disabled={!editor.dirty || editor.saving} onClick={editor.reset}>{labels.reset}</Button>
        <Button loading={editor.saving} disabled={!editor.dirty} onClick={() => void editor.save()}>{labels.save}</Button>
      </div>
    </div>
  );
}
