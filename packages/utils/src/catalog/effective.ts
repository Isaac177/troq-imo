import type { AttributeDefinition, AttributeGroup, AttributeGroupSection, AttributeValues } from '@mungini/types';
import { isEmptyValue } from './emptyValue';

export const sortAttributes = (definitions: AttributeDefinition[]): AttributeDefinition[] =>
  [...definitions].sort((a, b) => a.position - b.position || a.key.localeCompare(b.key));

export const isAttributeVisible = (definition: AttributeDefinition, values: AttributeValues): boolean => {
  if (!definition.dependsOnKey) return true;
  return !isEmptyValue(values[definition.dependsOnKey]);
};

export const visibleAttributes = (definitions: AttributeDefinition[], values: AttributeValues): AttributeDefinition[] =>
  sortAttributes(definitions).filter((definition) => isAttributeVisible(definition, values));

export const groupAttributes = (definitions: AttributeDefinition[], groups: AttributeGroup[]): AttributeGroupSection[] => {
  const known = new Map(groups.map((group) => [group.key, group]));
  const buckets = new Map<string, AttributeGroupSection>();
  groups.forEach((group) => buckets.set(group.key, { ...group, attributes: [] }));
  sortAttributes(definitions).forEach((definition) => {
    const groupKey = definition.groupKey !== null && known.has(definition.groupKey) ? definition.groupKey : '';
    const bucket = buckets.get(groupKey) ?? { key: groupKey, label: '', position: Number.MAX_SAFE_INTEGER, attributes: [] };
    bucket.attributes.push(definition);
    buckets.set(groupKey, bucket);
  });
  return [...buckets.values()].filter((section) => section.attributes.length > 0).sort((a, b) => a.position - b.position);
};

export const cardAttributeDefinitions = (definitions: AttributeDefinition[]): AttributeDefinition[] =>
  definitions
    .filter((definition) => definition.showOnCard)
    .sort((a, b) => (a.cardPosition ?? Number.MAX_SAFE_INTEGER) - (b.cardPosition ?? Number.MAX_SAFE_INTEGER))
    .slice(0, 3);

export const detailAttributeDefinitions = (definitions: AttributeDefinition[]): AttributeDefinition[] =>
  sortAttributes(definitions).filter((definition) => definition.showOnDetail && !definition.sensitive);

export const filterableDefinitions = (definitions: AttributeDefinition[]): AttributeDefinition[] =>
  definitions
    .filter((definition) => definition.filterable !== 'NONE')
    .sort((a, b) => (a.filterPosition ?? Number.MAX_SAFE_INTEGER) - (b.filterPosition ?? Number.MAX_SAFE_INTEGER) || a.position - b.position);

export const dependentsOf = (definitions: AttributeDefinition[], key: string): AttributeDefinition[] =>
  definitions.filter((definition) => definition.dependsOnKey === key);
