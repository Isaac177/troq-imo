import { useEffect, useState } from 'react';
import { buildAnswers, type QuestionAnswer, type QuestionValue } from '@/utils/assistant/questionAnswers';
import type { AssistantQuestion } from '@/types/assistant/assistant';

type Options = {
  questions: AssistantQuestion[];
  translate: (key: string) => string;
  onSubmit: (items: QuestionAnswer[]) => Promise<boolean>;
};

export const useQuestionForm = ({ questions, translate, onSubmit }: Options) => {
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

  const setValue = (questionId: string, value: QuestionValue) => {
    setValues((current) => ({ ...current, [questionId]: value }));
  };

  const toggle = (questionId: string, option: string) => {
    setValues((current) => {
      const picked = Array.isArray(current[questionId]) ? (current[questionId] as string[]) : [];
      const next = picked.includes(option) ? picked.filter((item) => item !== option) : [...picked, option];
      return { ...current, [questionId]: next };
    });
  };

  const submit = async () => {
    const build = buildAnswers(questions, values);
    setFlagged([...build.missing, ...build.invalid]);
    if (build.missing.length > 0) {
      setMessage(translate('answerRequired'));
      return;
    }
    if (build.invalid.length > 0) {
      setMessage(translate('answerNumberInvalid'));
      return;
    }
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
    setValue,
    toggle,
    submit,
    labels: {
      submit: translate('answerSubmit'),
      choose: translate('answerChoosePlaceholder'),
      chooseMany: translate('answerChooseMany'),
      textPlaceholder: translate('answerTextPlaceholder'),
      numberPlaceholder: translate('answerNumberPlaceholder'),
    },
  };
};

export type QuestionFormView = ReturnType<typeof useQuestionForm>;
