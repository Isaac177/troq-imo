import { describe, expect, test } from 'bun:test';
import { validateAttributes } from './validateAttributes';
import { definition, optionSets } from './fixtures';

const run = (definitions: ReturnType<typeof definition>[], values: Record<string, never> | Record<string, unknown>, mode: 'draft' | 'publish' = 'publish') =>
  validateAttributes({ definitions, values: values as never, optionSets, mode });

const codes = (found: ReturnType<typeof run>) => found.map((entry) => `${entry.code}:${entry.key}`);

describe('required rules', () => {
  const defs = [
    definition({ key: 'bedrooms', valueType: 'INTEGER', required: 'ON_PUBLISH' }),
    definition({ key: 'title_note', valueType: 'TEXT', required: 'ALWAYS' }),
  ];

  test('ON_PUBLISH only counts on publish', () => {
    expect(codes(run(defs, { title_note: 'x' }, 'draft'))).toEqual([]);
    expect(codes(run(defs, { title_note: 'x' }, 'publish'))).toEqual(['ATTRIBUTE_REQUIRED:bedrooms']);
  });

  test('ALWAYS counts on drafts too', () => {
    expect(codes(run(defs, {}, 'draft'))).toEqual(['ATTRIBUTE_REQUIRED:title_note']);
  });

  test('false is a value for booleans', () => {
    const flag = [definition({ key: 'has_guard', valueType: 'BOOLEAN', required: 'ALWAYS' })];
    expect(run(flag, { has_guard: false })).toEqual([]);
  });
});

describe('numbers', () => {
  const area = definition({ key: 'area_m2', valueType: 'DECIMAL', min: 10, max: 500, step: 0.5, unit: 'm2' });

  test('min, max and step', () => {
    expect(run([area], { area_m2: 5 })[0]?.params?.kind).toBe('min');
    expect(run([area], { area_m2: 600 })[0]?.params?.kind).toBe('max');
    expect(run([area], { area_m2: 10.3 })[0]?.params?.kind).toBe('step');
    expect(run([area], { area_m2: 40.5 })).toEqual([]);
  });

  test('integers reject decimals and wrong types', () => {
    const rooms = definition({ key: 'rooms', valueType: 'INTEGER' });
    expect(codes(run([rooms], { rooms: 2.5 }))).toEqual(['ATTRIBUTE_TYPE_INVALID:rooms']);
    expect(codes(run([rooms], { rooms: '2' }))).toEqual(['ATTRIBUTE_TYPE_INVALID:rooms']);
  });
});

describe('text', () => {
  test('max length and pattern', () => {
    const plate = definition({ key: 'plate', valueType: 'TEXT', maxLength: 6, pattern: '^[A-Z0-9]+$' });
    expect(run([plate], { plate: 'ABCDEFG' })[0]?.params?.kind).toBe('length');
    expect(codes(run([plate], { plate: 'ab1' }))).toEqual(['ATTRIBUTE_PATTERN_INVALID:plate']);
    expect(run([plate], { plate: 'AB12' })).toEqual([]);
  });

  test('dates must be YYYY-MM-DD', () => {
    const date = definition({ key: 'available_from', valueType: 'DATE' });
    expect(codes(run([date], { available_from: '12/03/2026' }))).toEqual(['ATTRIBUTE_TYPE_INVALID:available_from']);
    expect(run([date], { available_from: '2026-03-12' })).toEqual([]);
  });
});

describe('choices', () => {
  const make = definition({ key: 'make', valueType: 'CHOICE', optionSet: 'makes' });
  const model = definition({ key: 'model', valueType: 'CHOICE', optionSet: 'models', dependsOnKey: 'make', required: 'ON_PUBLISH' });

  test('option membership', () => {
    expect(codes(run([make], { make: 'ford' }))).toEqual(['ATTRIBUTE_OPTION_INVALID:make']);
  });

  test('dependent choice must match its parent', () => {
    expect(run([make, model], { make: 'toyota', model: 'corolla' })).toEqual([]);
    expect(codes(run([make, model], { make: 'toyota', model: 'civic' }))).toEqual(['ATTRIBUTE_DEPENDENCY_INVALID:model']);
  });

  test('dependent is not required while the parent is empty', () => {
    expect(codes(run([make, model], {}))).toEqual([]);
    expect(codes(run([make, model], { make: 'toyota' }))).toEqual(['ATTRIBUTE_REQUIRED:model']);
  });

  test('multi choice checks every code', () => {
    const extras = definition({ key: 'extras', valueType: 'MULTI_CHOICE', optionSet: 'makes' });
    expect(run([extras], { extras: ['toyota', 'honda'] })).toEqual([]);
    expect(codes(run([extras], { extras: ['toyota', 'x'] }))).toEqual(['ATTRIBUTE_OPTION_INVALID:extras']);
  });

  test('sets that are not inlined skip membership', () => {
    const big = definition({ key: 'color', valueType: 'CHOICE', optionSet: 'colors' });
    expect(run([big], { color: 'red' })).toEqual([]);
  });
});

describe('ranges and unknown keys', () => {
  const salary = definition({ key: 'salary', valueType: 'RANGE_MONEY_CDF', min: 100000 });

  test('range shape and order', () => {
    expect(run([salary], { salary: { min: 200000, max: 300000 } })).toEqual([]);
    expect(run([salary], { salary: { min: 300000, max: 200000 } })[0]?.params?.kind).toBe('range');
    expect(run([salary], { salary: { min: 50000, max: null } })[0]?.params?.kind).toBe('min');
    expect(codes(run([salary], { salary: 5 }))).toEqual(['ATTRIBUTE_TYPE_INVALID:salary']);
  });

  test('unknown keys are reported', () => {
    expect(codes(run([salary], { ghost: 1 }))).toEqual(['ATTRIBUTE_UNKNOWN:ghost']);
  });
});
