import { Button, Input, Select } from '@mungini/ui-web';
import type { QuestionFormView } from '@/hooks/assistant/useQuestionForm';
import type { AssistantQuestion } from '@/types/assistant/assistant';

type Props = { question: AssistantQuestion; view: QuestionFormView };

export default function QuestionField({ question, view }: Props) {
  const value = view.values[question.id];
  const text = typeof value === 'string' ? value : '';
  const picked = Array.isArray(value) ? value : [];
  const invalid = view.flagged.includes(question.id);
  if (question.inputKind === 'SINGLE') {
    return (
      <Select
        options={question.options.map((option) => ({ value: option.value, label: option.label }))}
        value={text}
        onValueChange={(next) => view.setValue(question.id, next)}
        placeholder={view.labels.choose}
        ariaLabel={question.prompt}
      />
    );
  }
  if (question.inputKind === 'MULTI') {
    return (
      <div role="group" aria-label={question.prompt} className="flex flex-wrap gap-1.5">
        {question.options.map((option) => {
          const selected = picked.includes(option.value);
          return (
            <Button key={option.value} type="button" size="sm" variant={selected ? 'primary' : 'outline'} aria-pressed={selected} onClick={() => view.toggle(question.id, option.value)}>
              {option.label}
            </Button>
          );
        })}
      </div>
    );
  }
  if (question.inputKind === 'NUMBER') {
    return (
      <div className="flex items-center gap-2">
        <Input inputMode="decimal" value={text} onChange={(event) => view.setValue(question.id, event.target.value)} placeholder={view.labels.numberPlaceholder} aria-label={question.prompt} aria-invalid={invalid} className="max-w-[180px]" />
        {question.unit ? <span className="text-label text-muted-foreground">{question.unit}</span> : null}
      </div>
    );
  }
  return <Input value={text} onChange={(event) => view.setValue(question.id, event.target.value)} placeholder={view.labels.textPlaceholder} aria-label={question.prompt} aria-invalid={invalid} />;
}
