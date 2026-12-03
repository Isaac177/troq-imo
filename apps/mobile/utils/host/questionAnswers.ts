import type { AssistantAnswer, AssistantQuestion } from '@/types/host/assistant';

export type QuestionValue = string | string[];

export type AnswerBuild = { items: AssistantAnswer[]; missing: string[]; invalid: string[] };

const numberPattern = /^\d+([.,]\d+)?$/;

export const buildAnswers = (questions: AssistantQuestion[], values: Record<string, QuestionValue>): AnswerBuild => {
  const items: AssistantAnswer[] = [];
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
      if (!numberPattern.test(text.replace(/\s/g, ''))) invalid.push(question.id);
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
