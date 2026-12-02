import { describe, expect, test } from 'bun:test';
import { violationMessage } from './violationMessage';

const dictionary: Record<string, string> = {
  ATTRIBUTE_REQUIRED: '{label} is required',
  ATTRIBUTE_OUT_OF_RANGE: '{label} is out of range',
  ATTRIBUTE_OUT_OF_RANGE_MIN: '{label} must be at least {min}',
};

const translate = (key: string, params: Record<string, string | number> = {}): string =>
  Object.entries(params).reduce((result, [name, value]) => result.replace(`{${name}}`, `${value}`), dictionary[key] ?? key);

describe('violationMessage', () => {
  test('uses the label and the generic code', () => {
    expect(violationMessage({ code: 'ATTRIBUTE_REQUIRED', key: 'bedrooms' }, { translate, label: 'Bedrooms' })).toBe('Bedrooms is required');
  });

  test('prefers the specific kind with formatted numbers', () => {
    const found = { code: 'ATTRIBUTE_OUT_OF_RANGE' as const, key: 'area', params: { kind: 'min', min: 10 } };
    expect(violationMessage(found, { translate, label: 'Area', formatNumber: (value) => `<${value}>` })).toBe('Area must be at least <10>');
  });

  test('falls back to the generic message', () => {
    const found = { code: 'ATTRIBUTE_OUT_OF_RANGE' as const, key: 'area', params: { kind: 'step' } };
    expect(violationMessage(found, { translate, label: 'Area' })).toBe('Area is out of range');
  });
});
