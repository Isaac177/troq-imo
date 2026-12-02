import { cn, Switch } from '@mungini/ui-web';
import CategoryRuleControl from './CategoryRuleControl';
import { useCategoryRuleLabels } from '@/hooks/categories/useCategoryRuleLabels';
import type { CategoryRulesEditor } from '@/hooks/categories/useCategoryRules';
import type { RuleFieldConfig } from '@/types/categories/rules';

type Props = { field: RuleFieldConfig; editor: CategoryRulesEditor };

export default function CategoryRuleRow({ field, editor }: Props) {
  const labels = useCategoryRuleLabels();
  const inherited = editor.draft.inherited[field.name];
  return (
    <div className="flex flex-col gap-3 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-body font-medium">{labels.label(field.name)}</p>
          <p className="text-label text-muted-foreground">{labels.hint(field.name)}</p>
          {field.name === 'listingTypes' ? <p className="text-label text-muted-foreground">{labels.wantedNote}</p> : null}
        </div>
        {editor.root ? null : (
          <label className="flex shrink-0 items-center gap-2 text-label text-muted-foreground">
            {labels.inherit}
            <Switch checked={inherited} onCheckedChange={(value) => editor.setInherited(field.name, value)} ariaLabel={`${labels.inherit}: ${labels.label(field.name)}`} />
          </label>
        )}
      </div>
      <div className={cn('transition-opacity duration-200 ease-in-out', inherited ? 'opacity-60' : 'opacity-100')}>
        <CategoryRuleControl field={field} editor={editor} disabled={inherited} />
      </div>
    </div>
  );
}
