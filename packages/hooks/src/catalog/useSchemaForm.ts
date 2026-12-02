import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AttributeValue, AttributeValues, CategorySchema, OptionSets, ValidationViolation } from '@mungini/types';
import {
  applyAttributeValue,
  groupAttributes,
  missingRequiredKeys,
  optionsFor,
  toAttributePayload,
  validateAttributes,
  violationsByKey,
  visibleAttributes,
} from '@mungini/utils';

type Options = {
  schema: CategorySchema | null;
  initialValues?: AttributeValues;
  extraOptionSets?: OptionSets;
  onChange?: (values: AttributeValues) => void;
};

const NO_VALUES: AttributeValues = {};

export const useSchemaForm = ({ schema, initialValues = NO_VALUES, extraOptionSets, onChange }: Options) => {
  const [values, setValuesState] = useState<AttributeValues>(initialValues);
  const [touched, setTouched] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [baseline, setBaseline] = useState<AttributeValues>(initialValues);

  const definitions = useMemo(() => schema?.attributes ?? [], [schema]);
  const groups = useMemo(() => schema?.groups ?? [], [schema]);
  const optionSets = useMemo<OptionSets>(() => ({ ...(schema?.optionSets ?? {}), ...(extraOptionSets ?? {}) }), [schema, extraOptionSets]);
  const visible = useMemo(() => visibleAttributes(definitions, values), [definitions, values]);
  const sections = useMemo(() => groupAttributes(visible, groups), [visible, groups]);

  useEffect(() => {
    onChange?.(values);
  }, [values]);

  const draftViolations = useMemo(() => validateAttributes({ definitions, values, optionSets, mode: 'draft' }), [definitions, values, optionSets]);
  const publishViolations = useMemo(() => validateAttributes({ definitions, values, optionSets, mode: 'publish' }), [definitions, values, optionSets]);
  const shown = useMemo<ValidationViolation[]>(() => {
    const source = submitted ? publishViolations : draftViolations;
    return submitted ? source : source.filter((entry) => entry.key !== undefined && touched.includes(entry.key));
  }, [submitted, publishViolations, draftViolations, touched]);
  const shownByKey = useMemo(() => violationsByKey(shown), [shown]);

  const setValue = useCallback(
    (key: string, value: AttributeValue) => {
      setValuesState((current) => applyAttributeValue(definitions, optionSets, current, key, value));
      setTouched((current) => (current.includes(key) ? current : [...current, key]));
    },
    [definitions, optionSets],
  );

  const reset = useCallback((next: AttributeValues = NO_VALUES) => {
    setValuesState(next);
    setBaseline(next);
    setTouched([]);
    setSubmitted(false);
  }, []);

  const validateForPublish = useCallback((): ValidationViolation[] => {
    setSubmitted(true);
    return publishViolations;
  }, [publishViolations]);

  const touch = useCallback((key: string) => setTouched((current) => (current.includes(key) ? current : [...current, key])), []);
  const optionsOf = useCallback((key: string) => {
    const definition = definitions.find((entry) => entry.key === key);
    return definition ? optionsFor(definition, optionSets, values) : [];
  }, [definitions, optionSets, values]);

  return {
    values,
    setValue,
    setValues: setValuesState,
    reset,
    touch,
    visible,
    sections,
    optionSets,
    optionsOf,
    violations: shown,
    errorFor: (key: string): ValidationViolation | null => shownByKey[key] ?? null,
    validateForPublish,
    isPublishable: publishViolations.length === 0,
    hasDraftErrors: draftViolations.length > 0,
    missingRequired: missingRequiredKeys(definitions, values, 'publish'),
    dirty: JSON.stringify(values) !== JSON.stringify(baseline),
    toPayload: useCallback(() => toAttributePayload(definitions, values), [definitions, values]),
  };
};
