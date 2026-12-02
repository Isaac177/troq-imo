import { describe, expect, test } from 'bun:test';
import { formatAttributeValue } from './formatAttribute';
import { definition, optionSets } from './fixtures';

const dictionary: Record<string, string> = {
  'units.m2': 'm2',
  'units.km': 'km',
  'boolean.yes': 'Yes',
  'boolean.no': 'No',
  'range.between': '{min} to {max}',
  'range.from': 'From {min}',
  'range.upTo': 'Up to {max}',
};

const translate = (key: string, params: Record<string, string | number> = {}): string =>
  Object.entries(params).reduce((result, [name, value]) => result.replace(`{${name}}`, `${value}`), dictionary[key] ?? key);

const show = (def: ReturnType<typeof definition>, value: Parameters<typeof formatAttributeValue>[1], locale = 'en', options = optionSets.makes) =>
  formatAttributeValue(def, value, { locale, translate, options });

describe('formatAttributeValue', () => {
  test('numbers with unit and grouping', () => {
    expect(show(definition({ key: 'mileage', valueType: 'INTEGER', unit: 'km' }), 120000)).toBe('120 000 km');
    expect(show(definition({ key: 'area', valueType: 'DECIMAL', unit: 'm2' }), 40.5, 'fr')).toBe('40,5 m2');
    expect(show(definition({ key: 'rent', valueType: 'MONEY_CDF' }), 1500000)).toBe('1 500 000 CDF');
  });

  test('year is never grouped', () => {
    expect(show(definition({ key: 'year', valueType: 'YEAR' }), 2019)).toBe('2019');
  });

  test('dates are dd/mm/yyyy', () => {
    expect(show(definition({ key: 'available', valueType: 'DATE' }), '2026-03-09')).toBe('09/03/2026');
  });

  test('booleans and choices', () => {
    const flag = definition({ key: 'guard', valueType: 'BOOLEAN' });
    expect(show(flag, true)).toBe('Yes');
    expect(show(flag, false)).toBe('No');
    expect(show(definition({ key: 'make', valueType: 'CHOICE' }), 'toyota')).toBe('Toyota');
    expect(show(definition({ key: 'make', valueType: 'CHOICE' }), 'unknown')).toBe('unknown');
    expect(show(definition({ key: 'makes', valueType: 'MULTI_CHOICE' }), ['toyota', 'honda'])).toBe('Toyota, Honda');
  });

  test('ranges', () => {
    const range = definition({ key: 'salary', valueType: 'RANGE_MONEY_CDF' });
    expect(show(range, { min: 100000, max: 200000 })).toBe('100 000 CDF to 200 000 CDF');
    expect(show(range, { min: 100000, max: null })).toBe('From 100 000 CDF');
    expect(show(definition({ key: 'beds', valueType: 'RANGE_INTEGER' }), { min: null, max: 4 })).toBe('Up to 4');
  });

  test('empty values give an empty string', () => {
    expect(show(definition({ key: 'note', valueType: 'TEXT' }), null)).toBe('');
    expect(show(definition({ key: 'note', valueType: 'TEXT' }), '')).toBe('');
  });
});
