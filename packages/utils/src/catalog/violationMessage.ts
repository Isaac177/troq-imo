import type { ValidationViolation } from '@mungini/types';
import { translateOr, type Translate, type TranslateParams } from './translate';

type MessageOptions = {
  translate: Translate;
  label?: string;
  formatNumber?: (value: number) => string;
};

const paramsOf = (violation: ValidationViolation, label: string, formatNumber: (value: number) => string): TranslateParams => {
  const result: TranslateParams = { key: violation.key ?? '', label };
  Object.entries(violation.params ?? {}).forEach(([name, value]) => {
    if (typeof value === 'number') result[name] = formatNumber(value);
    else if (typeof value === 'string') result[name] = value;
  });
  return result;
};

const kindOf = (violation: ValidationViolation): string => {
  const kind = violation.params?.kind;
  return typeof kind === 'string' ? kind.toUpperCase() : '';
};

export const violationMessage = (violation: ValidationViolation, { translate, label, formatNumber = (value) => `${value}` }: MessageOptions): string => {
  const params = paramsOf(violation, label ?? violation.key ?? '', formatNumber);
  const kind = kindOf(violation);
  const generic = translate(violation.code, params);
  if (kind === '') return generic;
  return translateOr(translate, `${violation.code}_${kind}`, generic, params);
};
