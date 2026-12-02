import type { AttributeDefinition, AttributeValue, AttributeValues, OptionSets } from '@mungini/types';
import { dependentsOf } from './effective';
import { isEmptyValue } from './emptyValue';
import { isDialCodeOnly } from '../phone';

const sameValue = (left: AttributeValue | undefined, right: AttributeValue | undefined): boolean => JSON.stringify(left ?? null) === JSON.stringify(right ?? null);

const stillValid = (definition: AttributeDefinition, optionSets: OptionSets, value: AttributeValue | undefined, parent: AttributeValue | undefined): boolean => {
  if (isEmptyValue(value)) return true;
  if (definition.optionSet === null || optionSets[definition.optionSet] === undefined) return false;
  if (typeof parent !== 'string' || parent === '') return false;
  const options = optionSets[definition.optionSet] ?? [];
  const codes = Array.isArray(value) ? value : [value];
  return codes.every((code) => options.some((option) => option.code === code && option.parentCode === parent));
};

export const applyAttributeValue = (
  definitions: AttributeDefinition[],
  optionSets: OptionSets,
  values: AttributeValues,
  key: string,
  value: AttributeValue,
): AttributeValues => {
  if (sameValue(values[key], value)) return values;
  const next: AttributeValues = { ...values, [key]: value };
  const queue = [key];
  while (queue.length > 0) {
    const parentKey = queue.shift() ?? '';
    dependentsOf(definitions, parentKey).forEach((dependent) => {
      if (isEmptyValue(next[dependent.key])) return;
      if (stillValid(dependent, optionSets, next[dependent.key], next[parentKey])) return;
      next[dependent.key] = null;
      queue.push(dependent.key);
    });
  }
  return next;
};

export const toAttributePayload = (definitions: AttributeDefinition[], values: AttributeValues): AttributeValues => {
  const payload: AttributeValues = {};
  definitions.forEach((definition) => {
    const value = values[definition.key];
    if (value === undefined || value === null) return;
    if (definition.valueType !== 'BOOLEAN' && isEmptyValue(value)) return;
    if (definition.valueType === 'PHONE' && typeof value === 'string' && isDialCodeOnly(value)) return;
    if (definition.dependsOnKey !== null && isEmptyValue(values[definition.dependsOnKey])) return;
    payload[definition.key] = value;
  });
  return payload;
};

export const missingRequiredKeys = (definitions: AttributeDefinition[], values: AttributeValues, mode: 'draft' | 'publish'): string[] =>
  definitions
    .filter((definition) => definition.required === 'ALWAYS' || (mode === 'publish' && definition.required === 'ON_PUBLISH'))
    .filter((definition) => definition.dependsOnKey === null || !isEmptyValue(values[definition.dependsOnKey]))
    .filter((definition) => definition.valueType === 'BOOLEAN' ? values[definition.key] === undefined || values[definition.key] === null : isEmptyValue(values[definition.key]))
    .map((definition) => definition.key);
