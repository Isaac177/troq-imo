import { describe, expect, test } from 'bun:test';
import { cardAttributeDefinitions, groupAttributes, isAttributeVisible } from './effective';
import { optionsFor } from './options';
import { definition, optionSets } from './fixtures';

describe('effective attributes', () => {
  const groups = [
    { key: 'details', label: 'Details', position: 2 },
    { key: 'basics', label: 'Basics', position: 1 },
  ];

  test('groups follow group position and attributes follow position', () => {
    const defs = [
      definition({ key: 'b', valueType: 'TEXT', groupKey: 'details', position: 2 }),
      definition({ key: 'a', valueType: 'TEXT', groupKey: 'basics', position: 5 }),
      definition({ key: 'c', valueType: 'TEXT', groupKey: 'details', position: 1 }),
      definition({ key: 'z', valueType: 'TEXT', groupKey: null, position: 0 }),
    ];
    const sections = groupAttributes(defs, groups);
    expect(sections.map((section) => section.key)).toEqual(['basics', 'details', '']);
    expect(sections[1]?.attributes.map((entry) => entry.key)).toEqual(['c', 'b']);
  });

  test('dependent attributes show once the parent has a value', () => {
    const model = definition({ key: 'model', valueType: 'CHOICE', dependsOnKey: 'make', optionSet: 'models' });
    expect(isAttributeVisible(model, {})).toBe(false);
    expect(isAttributeVisible(model, { make: 'toyota' })).toBe(true);
    expect(optionsFor(model, optionSets, { make: 'toyota' }).map((option) => option.code)).toEqual(['corolla']);
    expect(optionsFor(model, optionSets, {})).toEqual([]);
  });

  test('card attributes keep three in order', () => {
    const defs = [4, 3, 2, 1].map((position) => definition({ key: `k${position}`, valueType: 'TEXT', showOnCard: true, cardPosition: position }));
    expect(cardAttributeDefinitions(defs).map((entry) => entry.key)).toEqual(['k1', 'k2', 'k3']);
  });
});
