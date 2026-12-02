import type { AttributeDefinition, AttributeValues, OptionSets, ValidationViolation } from '@mungini/types';
import { isEmptyValue } from './emptyValue';
import { validateAttributeValue } from './validateAttribute';

export type ValidationMode = 'draft' | 'publish';

export type ValidateAttributesInput = {
  definitions: AttributeDefinition[];
  values: AttributeValues;
  optionSets: OptionSets;
  mode: ValidationMode;
};

const requiredNow = (definition: AttributeDefinition, mode: ValidationMode): boolean =>
  definition.required === 'ALWAYS' || (definition.required === 'ON_PUBLISH' && mode === 'publish');

const hiddenByParent = (definition: AttributeDefinition, values: AttributeValues): boolean =>
  definition.dependsOnKey !== null && isEmptyValue(values[definition.dependsOnKey]);

export const validateAttributes = ({ definitions, values, optionSets, mode }: ValidateAttributesInput): ValidationViolation[] => {
  const known = new Set(definitions.map((definition) => definition.key));
  const unknown = Object.keys(values)
    .filter((key) => !known.has(key) && !isEmptyValue(values[key]))
    .map((key): ValidationViolation => ({ code: 'ATTRIBUTE_UNKNOWN', key }));
  const checked = definitions.flatMap((definition): ValidationViolation[] => {
    const value = values[definition.key];
    if (isEmptyValue(value) && definition.valueType !== 'BOOLEAN') {
      if (hiddenByParent(definition, values)) return [];
      return requiredNow(definition, mode) ? [{ code: 'ATTRIBUTE_REQUIRED', key: definition.key }] : [];
    }
    if (value === undefined || value === null) return requiredNow(definition, mode) ? [{ code: 'ATTRIBUTE_REQUIRED', key: definition.key }] : [];
    const options = definition.optionSet === null ? null : (optionSets[definition.optionSet] ?? null);
    const parent = definition.dependsOnKey === null ? undefined : values[definition.dependsOnKey];
    return validateAttributeValue(definition, value, options, parent);
  });
  return [...unknown, ...checked];
};

export const violationsByKey = (violations: ValidationViolation[]): Record<string, ValidationViolation> => {
  const result: Record<string, ValidationViolation> = {};
  violations.forEach((violation) => {
    if (violation.key !== undefined && result[violation.key] === undefined) result[violation.key] = violation;
  });
  return result;
};
