import type { AttributeDefinition, AttributeValue, OptionItem, RangeValue } from '@mungini/types';
import { formatIsoDay } from '../date/formatDay';
import { formatCdf } from '../money';
import { formatNumber } from '../number';
import { isEmptyValue, isRangeValue } from './emptyValue';
import { optionLabel } from './options';
import { translateOr, type Translate } from './translate';

export type AttributeFormatOptions = {
  locale: string;
  translate: Translate;
  options?: OptionItem[];
};

const unitLabel = (definition: AttributeDefinition, translate: Translate): string =>
  definition.unit === null ? '' : translateOr(translate, `units.${definition.unit}`, definition.unit);

const withUnit = (text: string, unit: string): string => (unit === '' ? text : `${text} ${unit}`);

const numberText = (definition: AttributeDefinition, value: number, { locale, translate }: AttributeFormatOptions): string => {
  if (definition.valueType === 'MONEY_CDF') return formatCdf(value, locale, 0);
  if (definition.valueType === 'YEAR') return `${Math.trunc(value)}`;
  const digits = definition.valueType === 'INTEGER' ? 0 : undefined;
  return withUnit(formatNumber(value, locale, digits), unitLabel(definition, translate));
};

const rangeBound = (definition: AttributeDefinition, value: number, locale: string): string =>
  definition.valueType === 'RANGE_MONEY_CDF' ? formatCdf(value, locale, 0) : formatNumber(value, locale, 0);

const rangeText = (definition: AttributeDefinition, value: RangeValue, { locale, translate }: AttributeFormatOptions): string => {
  const unit = definition.valueType === 'RANGE_MONEY_CDF' ? '' : unitLabel(definition, translate);
  const min = value.min === null ? null : rangeBound(definition, value.min, locale);
  const max = value.max === null ? null : rangeBound(definition, value.max, locale);
  if (min !== null && max !== null) return withUnit(translate('range.between', { min, max }), unit);
  if (min !== null) return withUnit(translate('range.from', { min }), unit);
  if (max !== null) return withUnit(translate('range.upTo', { max }), unit);
  return '';
};

export const formatAttributeValue = (definition: AttributeDefinition, value: AttributeValue | undefined, options: AttributeFormatOptions): string => {
  if (definition.valueType !== 'BOOLEAN' && isEmptyValue(value)) return '';
  if (value === undefined || value === null) return '';
  switch (definition.valueType) {
    case 'BOOLEAN':
      return booleanText(options.translate, value === true);
    case 'CHOICE':
      return typeof value === 'string' ? optionLabel(options.options ?? [], value) : '';
    case 'MULTI_CHOICE':
      return Array.isArray(value) ? value.map((code) => optionLabel(options.options ?? [], code)).join(', ') : '';
    case 'DATE':
      return typeof value === 'string' ? formatIsoDay(value) : '';
    case 'INTEGER':
    case 'DECIMAL':
    case 'MONEY_CDF':
    case 'YEAR':
      return typeof value === 'number' ? numberText(definition, value, options) : '';
    case 'RANGE_INTEGER':
    case 'RANGE_MONEY_CDF':
      return isRangeValue(value) ? rangeText(definition, value, options) : '';
    default:
      return typeof value === 'string' ? value : '';
  }
};

const booleanText = (translate: Translate, yes: boolean): string => translate(yes ? 'boolean.yes' : 'boolean.no');
