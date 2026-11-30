import { Button } from '@mungini/ui-web';
import QuestionField from '@/components/assistant/chat/QuestionField';
import type { QuestionFormView } from '@/hooks/assistant/useQuestionForm';

type Props = { view: QuestionFormView };

export default function QuestionForm({ view }: Props) {
  return (
    <form
      className="flex animate-rise flex-col gap-3 rounded-xl bg-muted px-3.5 py-3"
      onSubmit={(event) => {
        event.preventDefault();
        void view.submit();
      }}
    >
      {view.questions.map((question) => (
        <div key={question.id} className="flex flex-col gap-1.5">
          <p className="text-body font-medium text-foreground">{question.prompt}</p>
          <QuestionField question={question} view={view} />
        </div>
      ))}
      {view.message ? <p role="alert" className="text-label text-destructive">{view.message}</p> : null}
      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="sm" loading={view.submitting} disabled={view.submitting}>{view.labels.submit}</Button>
      </div>
    </form>
  );
}
