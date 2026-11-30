import { Textarea } from '@mungini/ui-web';
import AiFieldHint from '@/components/properties/AiFieldHint';
import AiRefineBox from '@/components/properties/AiRefineBox';
import type { PostFieldsView } from '@/hooks/posts/usePostFields';
import type { FormHint, RefineBoxView } from '@/hooks/properties/useFormAssist';

type RefineLabels = { label: string; placeholder: string; submitLabel: string };

type Rules = {
  labelEn: string;
  labelFr: string;
  en: string;
  fr: string;
  setEn: (value: string) => void;
  setFr: (value: string) => void;
  hintEn: FormHint | null;
  hintFr: FormHint | null;
  refine: RefineBoxView;
};

type Props = {
  fields: PostFieldsView;
  labels: { descriptionEn: string; descriptionFr: string };
  hints: { en: FormHint | null; fr: FormHint | null };
  description: RefineBoxView;
  refineLabels: RefineLabels;
  disabled?: boolean;
  rules?: Rules;
};

export default function PostWritingSection({ fields, labels, hints, description, refineLabels, disabled, rules }: Props) {
  const { values, set } = fields;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.descriptionEn}
          <Textarea rows={6} value={values.descriptionEn} onChange={(event) => set('descriptionEn')(event.target.value)} disabled={disabled} aria-label={labels.descriptionEn} />
          {hints.en ? <AiFieldHint text={hints.en.text} busy={hints.en.busy} onClick={hints.en.onClick} /> : null}
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.descriptionFr}
          <Textarea rows={6} value={values.descriptionFr} onChange={(event) => set('descriptionFr')(event.target.value)} disabled={disabled} aria-label={labels.descriptionFr} />
          {hints.fr ? <AiFieldHint text={hints.fr.text} busy={hints.fr.busy} onClick={hints.fr.onClick} /> : null}
        </label>
      </div>
      {description.visible ? <AiRefineBox label={refineLabels.label} placeholder={refineLabels.placeholder} submitLabel={refineLabels.submitLabel} value={description.instruction} busy={description.busy} onChange={description.setInstruction} onSubmit={description.submit} /> : null}
      {rules ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-label text-muted-foreground">
              {rules.labelEn}
              <Textarea rows={3} value={rules.en} onChange={(event) => rules.setEn(event.target.value)} disabled={disabled} aria-label={rules.labelEn} />
              {rules.hintEn ? <AiFieldHint text={rules.hintEn.text} busy={rules.hintEn.busy} onClick={rules.hintEn.onClick} /> : null}
            </label>
            <label className="flex flex-col gap-1 text-label text-muted-foreground">
              {rules.labelFr}
              <Textarea rows={3} value={rules.fr} onChange={(event) => rules.setFr(event.target.value)} disabled={disabled} aria-label={rules.labelFr} />
              {rules.hintFr ? <AiFieldHint text={rules.hintFr.text} busy={rules.hintFr.busy} onClick={rules.hintFr.onClick} /> : null}
            </label>
          </div>
          {rules.refine.visible ? <AiRefineBox label={refineLabels.label} placeholder={refineLabels.placeholder} submitLabel={refineLabels.submitLabel} value={rules.refine.instruction} busy={rules.refine.busy} onChange={rules.refine.setInstruction} onSubmit={rules.refine.submit} /> : null}
        </>
      ) : null}
    </div>
  );
}
