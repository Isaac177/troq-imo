import { describe, expect, test } from 'bun:test';
import { pickBadge, sameValue } from './fieldEvidence';

const text = (key: string) => key;
const item = (overrides: Partial<{ fieldPath: string; value: string; source: string; status: string; needsConfirmation: boolean }> = {}) => ({
  fieldPath: 'bedrooms', value: '3', source: 'photo', status: 'PROPOSED', needsConfirmation: true, ...overrides,
});

describe('pickBadge', () => {
  test('flags photo facts that still need confirmation', () => {
    expect(pickBadge([item()], 'bedrooms', '3', text)).toEqual({ text: 'badgePhotoToConfirm', tone: 'warning' });
  });

  test('shows an edited badge when the owner changed the value', () => {
    expect(pickBadge([item()], 'bedrooms', '4', text)?.text).toBe('badgeEdited');
  });

  test('maps form keys to evidence field paths', () => {
    expect(pickBadge([item({ fieldPath: 'areaSqm', value: '120', source: 'existing_record', needsConfirmation: false })], 'area', '120.0', text)?.text).toBe('badgeAssistant: sources.existing_record');
  });

  test('uses the latest evidence and statuses', () => {
    expect(pickBadge([item({ status: 'REJECTED' })], 'bedrooms', '3', text)?.tone).toBe('danger');
    expect(pickBadge([item({ status: 'CONFIRMED' })], 'bedrooms', '3', text)?.tone).toBe('success');
    expect(pickBadge([item(), item({ status: 'REPLACED', value: '5' })], 'bedrooms', '5', text)?.text).toBe('badgeReplaced');
  });

  test('returns nothing without evidence', () => {
    expect(pickBadge([], 'price', '1', text)).toBeNull();
    expect(sameValue('1.0', '1')).toBe(true);
  });
});
