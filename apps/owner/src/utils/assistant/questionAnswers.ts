import type { AssistantQuestion } from '@/types/assistant/assistant';

export type QuestionValue = string | string[];

export type QuestionAnswer = { questionId: string; answer: string; values: string[] };

export type AnswerBuild = { items: QuestionAnswer[]; missing: string[]; invalid: string[] };

const NUMBER_PATTERN = /^\d+([.,]\d+)?$/;

export const isNumberText = (value: string) => NUMBER_PATTERN.test(value.replace(/\s/g, ''));

export const buildAnswers = (questions: AssistantQuestion[], values: Record<string, QuestionValue>): AnswerBuild => {
  const items: QuestionAnswer[] = [];
  const missing: string[] = [];
  const invalid: string[] = [];
  for (const question of questions) {
    const value = values[question.id];
    if (question.inputKind === 'MULTI') {
      const picked = Array.isArray(value) ? value : [];
      if (picked.length === 0) missing.push(question.id);
      else items.push({ questionId: question.id, answer: '', values: picked });
      continue;
    }
    const text = typeof value === 'string' ? value.trim() : '';
    if (text === '') {
      missing.push(question.id);
      continue;
    }
    if (question.inputKind === 'NUMBER') {
      if (!isNumberText(text)) invalid.push(question.id);
      else items.push({ questionId: question.id, answer: text.replace(/\s/g, ''), values: [] });
      continue;
    }
    if (question.inputKind === 'SINGLE') {
      items.push({ questionId: question.id, answer: text, values: [text] });
      continue;
    }
    items.push({ questionId: question.id, answer: text, values: [] });
  }
  return { items, missing, invalid };
};
