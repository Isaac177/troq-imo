import { describe, expect, test } from 'bun:test';
import { applyAttributeValue, missingRequiredKeys, toAttributePayload } from './formState';
import { changePriceModel, priceFromForm, EMPTY_PRICE_FORM } from './priceForm';
import { definition, optionSets, rules } from './fixtures';

const defs = [
  definition({ key: 'make', valueType: 'CHOICE', optionSet: 'makes', required: 'ON_PUBLISH' }),
  definition({ key: 'model', valueType: 'CHOICE', optionSet: 'models', dependsOnKey: 'make', required: 'ON_PUBLISH' }),
  definition({ key: 'trim', valueType: 'CHOICE', optionSet: 'trims', dependsOnKey: 'model' }),
  definition({ key: 'guard', valueType: 'BOOLEAN' }),
];

describe('dependent choice reset', () => {
  test('changing the parent clears an invalid child and its own dependents', () => {
    const start = { make: 'toyota', model: 'corolla', trim: 'le' };
    const next = applyAttributeValue(defs, optionSets, start, 'make', 'honda');
    expect(next.make).toBe('honda');
    expect(next.model).toBeNull();
    expect(next.trim).toBeNull();
  });

  test('a child that is still valid is kept', () => {
    const start = { make: 'toyota', model: 'corolla' };
    expect(applyAttributeValue(defs, optionSets, start, 'make', 'toyota')).toBe(start);
  });

  test('a child of a set that is not inlined is cleared when the parent changes', () => {
    const start = { make: 'toyota', model: 'corolla', trim: 'le' };
    const next = applyAttributeValue(defs, optionSets, start, 'model', 'civic');
    expect(next.trim).toBeNull();
  });
});

describe('payload and missing keys', () => {
  test('payload drops empties and hidden dependents, keeps false', () => {
    const payload = toAttributePayload(defs, { make: null, model: 'corolla', guard: false });
    expect(payload).toEqual({ guard: false });
  });

  test('missing required keys depend on the mode', () => {
    expect(missingRequiredKeys(defs, {}, 'draft')).toEqual([]);
    expect(missingRequiredKeys(defs, {}, 'publish')).toEqual(['make']);
    expect(missingRequiredKeys(defs, { make: 'toyota' }, 'publish')).toEqual(['model']);
  });
});

describe('price form', () => {
  test('changing the model clears fields it does not use', () => {
    const form = { ...EMPTY_PRICE_FORM, model: 'RANGE' as const, cdf: '100', maxCdf: '200', period: 'ONE_TIME' as const };
    const next = changePriceModel(form, 'FIXED', rules);
    expect(next.maxCdf).toBe('');
    expect(next.cdf).toBe('100');
    const free = changePriceModel(next, 'ON_REQUEST', rules);
    expect(free.cdf).toBe('');
    expect(free.period).toBe('');
  });

  test('converts to a listing price', () => {
    const form = changePriceModel({ ...EMPTY_PRICE_FORM, cdf: '2500' }, 'FIXED', rules);
    expect(priceFromForm(form)).toEqual({ model: 'FIXED', cdf: 2500, maxCdf: null, usd: null, maxUsd: null, period: 'ONE_TIME', unit: null });
    const usd = changePriceModel({ ...EMPTY_PRICE_FORM, currency: 'USD', cdf: '150.5' }, 'FIXED', rules);
    expect(priceFromForm(usd)).toEqual({ model: 'FIXED', cdf: null, maxCdf: null, usd: 150.5, maxUsd: null, period: 'ONE_TIME', unit: null });
    expect(priceFromForm(EMPTY_PRICE_FORM)).toBeNull();
  });
});

describe('phone payload', () => {
  test('a dial code without a number is not sent', () => {
    const phone = definition({ key: 'contact_phone', valueType: 'PHONE' });
    expect(toAttributePayload([phone], { contact_phone: '+243' })).toEqual({});
    expect(toAttributePayload([phone], { contact_phone: '+243812345678' })).toEqual({ contact_phone: '+243812345678' });
  });
});
