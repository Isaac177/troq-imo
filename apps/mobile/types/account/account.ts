import type { components } from '@mungini/api';

export type ProfileInput = components['schemas']['ProfileInput'];

export type AccountFact = {
  key: string;
  label: string;
  value: string;
  missing: boolean;
  last: boolean;
};

export type AccountLanguageOption = {
  value: string;
  label: string;
};
