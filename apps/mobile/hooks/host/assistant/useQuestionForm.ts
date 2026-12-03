import { useEffect, useState } from 'react';
import { buildAnswers, type QuestionValue } from '@/utils/host/questionAnswers';
import type { AssistantAnswer, AssistantQuestion } from '@/types/host/assistant';
import { useAssistantCopy } from '@/hooks/host/assistant/useAssistantCopy';

type Options = { questions: AssistantQuestion[]; onSubmit: (items: AssistantAnswer[]) => Promise<boolean> };

export const useQuestionForm = ({ questions, onSubmit }: Options) => {
  const { copy } = useAssistantCopy();
  const [values, setValues] = useState<Record<string, QuestionValue>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const batch = questions.map((question) => question.id).join(',');

  useEffect(() => {
    setValues({});
    setFlagged([]);
    setMessage('');
  }, [batch]);

  const toggle = (questionId: string, option: string) =>
    setValues((current) => {
      const picked = Array.isArray(current[questionId]) ? (current[questionId] as string[]) : [];
      return { ...current, [questionId]: picked.includes(option) ? picked.filter((item) => item !== option) : [...picked, option] };
    });

  const submit = async () => {
    const build = buildAnswers(questions, values);
    setFlagged([...build.missing, ...build.invalid]);
    if (build.missing.length > 0) return setMessage(copy('answerRequired'));
    if (build.invalid.length > 0) return setMessage(copy('answerNumberInvalid'));
    setMessage('');
    setSubmitting(true);
    try {
      await onSubmit(build.items);
    } finally {
      setSubmitting(false);
    }
  };

  return {
    questions,
    values,
    flagged,
    message,
    submitting,
    toggle,
    submit,
    setValue: (questionId: string, value: QuestionValue) => setValues((current) => ({ ...current, [questionId]: value })),
    labels: { title: copy('awaitingAnswer'), submit: copy('answerSubmit'), text: copy('answerTextPlaceholder'), number: copy('answerNumberPlaceholder') },
  };
};

export type QuestionFormView = ReturnType<typeof useQuestionForm>;
