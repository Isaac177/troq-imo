import { describe, expect, test } from 'bun:test';
import { cdfToMinor, formatCdf, formatCharge, minorToCdf } from './money';

describe('charges', () => {
  test('cdf converts up to the next cent', () => {
    expect(cdfToMinor(28000, 2800)).toBe(1000);
    expect(cdfToMinor(28001, 2800)).toBe(1001);
    expect(cdfToMinor(45000, 2800)).toBe(1608);
  });

  test('cents convert down to whole francs', () => {
    expect(minorToCdf(1000, 2800.5)).toBe(28005);
    expect(minorToCdf(1, 2800.5)).toBe(28);
  });

  test('amounts format per currency', () => {
    expect(formatCharge(5000, 'CDF', 'en')).toBe(formatCdf(5000, 'en', 0));
    expect(formatCharge(525, 'USD', 'en')).toContain('5.25');
    expect(formatCharge(525, 'USD', 'en')).toContain('USD');
    expect(formatCharge(null, 'USD', 'en')).toBe('');
  });
});
