import { describe, expect, test } from 'bun:test';
import { formatCdf } from './money';
import { createNumberFormat, formatNumber } from './number';

describe('number formatting', () => {
  test('groups thousands with a space, never a comma', () => {
    expect(formatNumber(1234567, 'en')).toBe('1 234 567');
    expect(formatNumber(1234567, 'fr')).toBe('1 234 567');
    expect(formatNumber(999, 'fr')).toBe('999');
  });

  test('keeps the decimal separator of the language', () => {
    expect(formatNumber(1234.5, 'en', 2)).toBe('1 234.50');
    expect(formatNumber(1234.5, 'fr', 2)).toBe('1 234,50');
  });

  test('formats money and percentages', () => {
    expect(formatCdf(250000, 'fr', 0)).toBe('250 000 CDF');
    expect(formatCdf('', 'fr')).toBe('');
    expect(createNumberFormat('en', { style: 'percent', maximumFractionDigits: 1 }).format(0.125)).toBe('12.5%');
    expect(createNumberFormat('fr', { style: 'percent', maximumFractionDigits: 1 }).format(0.125)).toBe('12,5 %');
  });

  test('keeps decimals when no digits are asked for', () => {
    expect(formatNumber(40.5, 'en')).toBe('40.5');
    expect(formatNumber(4000.25, 'fr')).toBe('4\u00a0000,25');
    expect(formatNumber(12, 'fr')).toBe('12');
  });

  test('ignores values that are not numbers', () => {
    expect(formatNumber('abc', 'en')).toBe('');
    expect(formatNumber(null, 'en')).toBe('');
  });
});
