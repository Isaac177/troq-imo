import { ATTRIBUTE_UNITS } from '@mungini/types';
import type { Translate } from './translate';

export type CatalogCopy = {
  locale: string;
  translateAttributes: Translate;
  translatePrice: Translate;
  choose: string;
  chooseFirst: (parent: string) => string;
  search: string;
  noOptions: string;
  loadMore: string;
  loading: string;
  from: string;
  to: string;
  min: string;
  max: string;
  yes: string;
  no: string;
  add: string;
  remove: string;
  clear: string;
  any: string;
  selectedCount: (count: number) => string;
  units: Record<string, string>;
  price: {
    model: string;
    amount: string;
    maxAmount: string;
    currency: string;
    period: string;
    unit: string;
    models: Record<string, string>;
    periods: Record<string, string>;
  };
};

type CopySources = {
  locale: string;
  attributes: Translate;
  priceModels: Translate;
};

const lookup = (translate: Translate, group: string, keys: readonly string[]): Record<string, string> =>
  Object.fromEntries(keys.map((key) => [key, translate(`${group}.${key}`)]));

export const createCatalogCopy = ({ locale, attributes, priceModels }: CopySources): CatalogCopy => ({
  locale,
  translateAttributes: attributes,
  translatePrice: priceModels,
  choose: attributes('choose'),
  chooseFirst: (parent) => attributes('chooseFirst', { parent }),
  search: attributes('search'),
  noOptions: attributes('noOptions'),
  loadMore: attributes('loadMore'),
  loading: attributes('loading'),
  from: attributes('from'),
  to: attributes('to'),
  min: attributes('min'),
  max: attributes('max'),
  yes: attributes('yes'),
  no: attributes('no'),
  add: attributes('add'),
  remove: attributes('remove'),
  clear: attributes('clear'),
  any: attributes('any'),
  selectedCount: (count) => attributes('selectedCount', { count }),
  units: lookup(attributes, 'units', ATTRIBUTE_UNITS),
  price: {
    model: priceModels('field.model'),
    amount: priceModels('field.amount'),
    currency: priceModels('field.currency'),
    maxAmount: priceModels('field.maxAmount'),
    period: priceModels('field.period'),
    unit: priceModels('field.unit'),
    models: lookup(priceModels, 'models', ['FIXED', 'NEGOTIABLE', 'FROM', 'RANGE', 'ON_REQUEST', 'FREE', 'EXCHANGE']),
    periods: lookup(priceModels, 'periods', ['ONE_TIME', 'HOUR', 'DAY', 'NIGHT', 'WEEK', 'MONTH', 'YEAR', 'PER_UNIT']),
  },
});
