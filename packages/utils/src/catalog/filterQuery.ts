import type { AttributeDefinition, FilterState } from '@mungini/types';
import { filterParamSpecs, paramSpecsOf, type FilterParamSpec } from './filterParams';

const decode = (text: string): string => {
  try {
    return decodeURIComponent(text.replace(/\+/g, ' '));
  } catch {
    return text;
  }
};

const splitValues = (raw: string): string[] => raw.split(',').map(decode).filter((value) => value !== '');

const keepFor = (spec: FilterParamSpec, values: string[]): string[] => {
  if (values.length === 0) return [];
  if (spec.kind === 'multi') return values;
  if (spec.kind === 'boolean') return values[0] === 'true' ? ['true'] : [];
  return [values[0] ?? ''];
};

export const parseFilterQuery = (query: string, definitions: AttributeDefinition[]): FilterState => {
  const specs = new Map(filterParamSpecs(definitions).map((spec) => [spec.param, spec]));
  const state: FilterState = {};
  query
    .replace(/^\?/, '')
    .split('&')
    .filter((pair) => pair !== '')
    .forEach((pair) => {
      const at = pair.indexOf('=');
      const name = decode(at === -1 ? pair : pair.slice(0, at));
      const spec = specs.get(name);
      if (!spec) return;
      const kept = keepFor(spec, splitValues(at === -1 ? '' : pair.slice(at + 1)));
      if (kept.length > 0) state[name] = kept;
    });
  return state;
};

export const buildFilterQuery = (state: FilterState, definitions: AttributeDefinition[]): string =>
  filterParamSpecs(definitions)
    .flatMap((spec) => {
      const values = state[spec.param] ?? [];
      return values.length === 0 ? [] : [`${spec.param}=${values.map((value) => encodeURIComponent(value)).join(',')}`];
    })
    .join('&');

const without = (state: FilterState, param: string): FilterState => Object.fromEntries(Object.entries(state).filter(([name]) => name !== param));

export const setSingleFilter = (state: FilterState, param: string, value: string | null): FilterState => {
  const rest = without(state, param);
  return value === null || value === '' ? rest : { ...rest, [param]: [value] };
};

export const toggleFilterValue = (state: FilterState, param: string, value: string): FilterState => {
  const current = state[param] ?? [];
  const next = current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value];
  const rest = without(state, param);
  return next.length === 0 ? rest : { ...rest, [param]: next };
};

export const setBooleanFilter = (state: FilterState, param: string, checked: boolean): FilterState => setSingleFilter(state, param, checked ? 'true' : null);

export const clearFilterParams = (state: FilterState, params: string[]): FilterState =>
  Object.fromEntries(Object.entries(state).filter(([param]) => !params.includes(param)));

export const clearAttributeFilter = (state: FilterState, definition: AttributeDefinition): FilterState =>
  clearFilterParams(state, paramSpecsOf(definition).map((spec) => spec.param));

export const activeFilterCount = (state: FilterState, definitions: AttributeDefinition[]): number => {
  const seen = new Set<string>();
  filterParamSpecs(definitions).forEach((spec) => {
    if ((state[spec.param] ?? []).length === 0 || spec.param === 'sort' || spec.param === 'q') return;
    seen.add(spec.attributeKey ?? spec.param.replace(/_(min|max)$/, ''));
  });
  return seen.size;
};
