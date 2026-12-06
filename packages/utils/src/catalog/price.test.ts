import { describe, expect, test } from 'bun:test';
import type { ListingPrice } from '@mungini/types';
import { formatPrice } from './formatPrice';
import { validateListingCore, validatePrice } from './validateListing';
import { rules } from './fixtures';

const dictionary: Record<string, string> = {
  'display.onRequest': 'On request',
  'display.free': 'Free',
  'display.exchange': 'Exchange',
  'display.negotiable': '{price} negotiable',
  'display.from': 'From {price}',
  'display.range': '{min} to {max}',
  'periodSuffix.NIGHT': '/ night',
  'periodSuffix.PER_UNIT': '/ {unit}',
  'units.kg': 'kg',
};

const translate = (key: string, params: Record<string, string | number> = {}): string => {
  const text = dictionary[key] ?? key;
  return Object.entries(params).reduce((result, [name, value]) => result.replace(`{${name}}`, `${value}`), text);
};

const price = (overrides: Partial<ListingPrice>): ListingPrice => ({ model: 'FIXED', cdf: null, maxCdf: null, period: null, unit: null, ...overrides });
const show = (value: ListingPrice, locale = 'en') => formatPrice(value, { locale, translate });

describe('formatPrice usd', () => {
  test('usd amounts show decimals only when needed', () => {
    expect(show(price({ usd: 150 }))).toBe('150\u00a0USD');
    expect(show(price({ usd: 150.5 }))).toBe('150,50\u00a0USD'.replace(',', '.'));
    expect(show(price({ model: 'RANGE', usd: 350, maxUsd: 520 }))).toBe('350 to 520\u00a0USD');
  });
});

describe('formatPrice', () => {
  test('fixed groups with a non breaking space', () => {
    expect(show(price({ cdf: 250000 }))).toBe('250\u00a0000\u00a0CDF');
    expect(show(price({ cdf: 250000 }), 'fr')).toBe('250\u00a0000\u00a0CDF');
  });

  test('models', () => {
    expect(show(price({ model: 'NEGOTIABLE', cdf: 1000 }))).toContain('negotiable');
    expect(show(price({ model: 'FROM', cdf: 1000 }))).toStartWith('From ');
    expect(show(price({ model: 'RANGE', cdf: 1000, maxCdf: 5000 }))).toContain(' to ');
    expect(show(price({ model: 'ON_REQUEST' }))).toBe('On request');
    expect(show(price({ model: 'FREE' }))).toBe('Free');
    expect(show(price({ model: 'EXCHANGE' }))).toBe('Exchange');
  });

  test('periods and units', () => {
    expect(show(price({ cdf: 1000, period: 'NIGHT' }))).toEndWith('/ night');
    expect(show(price({ cdf: 1000, period: 'ONE_TIME' }))).toEndWith('CDF');
    expect(show(price({ cdf: 1000, period: 'PER_UNIT', unit: 'kg' }))).toEndWith('/ kg');
    expect(show(price({ cdf: 1000, period: 'NIGHT' }), 'fr')).toContain('1 000');
  });

  test('missing amount gives an empty string', () => {
    expect(show(price({ model: 'FIXED' }))).toBe('');
  });
});

describe('price validation', () => {
  test('required and range', () => {
    expect(validatePrice(price({ model: 'FIXED' }), rules).map((entry) => entry.code)).toEqual(['PRICE_REQUIRED']);
    expect(validatePrice(price({ model: 'ON_REQUEST' }), rules)).toEqual([]);
    const wide = { ...rules, priceModels: [...rules.priceModels, 'RANGE' as const] };
    expect(validatePrice(price({ model: 'RANGE', cdf: 5000, maxCdf: 1000 }), wide).map((entry) => entry.code)).toEqual(['PRICE_RANGE_INVALID']);
  });

  test('allowed models and periods', () => {
    expect(validatePrice(price({ model: 'FREE' }), rules).map((entry) => entry.code)).toEqual(['CATEGORY_PRICE_MODEL_NOT_ALLOWED']);
    expect(validatePrice(price({ cdf: 1000, period: 'NIGHT' }), rules).map((entry) => entry.code)).toEqual(['CATEGORY_PRICE_PERIOD_NOT_ALLOWED']);
  });

  test('listing core', () => {
    const found = validateListingCore({ listingType: 'HIRE', sellerType: 'INDIVIDUAL', photoCount: 0, price: price({ cdf: 1000 }) }, rules);
    expect(found.map((entry) => entry.code)).toEqual(['CATEGORY_LISTING_TYPE_NOT_ALLOWED', 'CATEGORY_PHOTOS_OUT_OF_RANGE']);
  });
});
