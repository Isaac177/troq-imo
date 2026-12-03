import { formatCdf, formatDateTime, formatNumber } from '@mungini/utils';
import type { CategoryNode, CategoryOption, HomeCard, HomeCategory, HomeCopy, ListingCard } from '@/types/home/home';

type Attribute = ListingCard['cardAttributes'][number];

const defaultTimeZone = 'Africa/Lubumbashi';

const attributeValue = (attribute: Attribute, language: string) => {
  if (typeof attribute.value === 'boolean') return attribute.label;
  if (typeof attribute.value === 'number') {
    return attribute.valueType === 'YEAR' ? String(attribute.value) : formatNumber(attribute.value, language);
  }
  return String(attribute.value);
};

const attributeFact = (language: string) => (attribute: Attribute) => {
  if (attribute.display) return attribute.display;
  const value = attributeValue(attribute, language);
  if (attribute.valueType === 'YEAR') return value;
  return attribute.unit ? `${value} ${attribute.unit}` : `${value} ${attribute.label.toLowerCase()}`;
};

const priceText = (price: ListingCard['price'], language: string, copy: HomeCopy) => {
  if (price.model === 'ON_REQUEST' || price.cdf === null || price.cdf === undefined) return copy.priceOnRequest;
  const amount = formatCdf(price.cdf, language, 0);
  return price.period === 'MONTH' ? `${amount} ${copy.perMonth}` : amount;
};

export const toHomeCards = (items: ListingCard[], language: string, timeZone: string | undefined, copy: HomeCopy): HomeCard[] =>
  items.map((card) => ({
    id: card.id,
    title: card.title,
    price: priceText(card.price, language, copy),
    place: card.regionName ?? '',
    facts: card.cardAttributes.map(attributeFact(language)).join(' · '),
    coverUrl: card.coverUrl ?? null,
    posted: card.publishedAt ? formatDateTime(card.publishedAt, timeZone ?? defaultTimeZone) : '',
  }));

export const toHomeCategories = (tree: CategoryNode[]): HomeCategory[] =>
  tree.map((node) => ({ code: node.path, name: node.name, icon: node.icon }));

const flattenNode = (node: CategoryNode, level: number): CategoryOption[] => [
  { code: node.path, name: level === 1 ? node.name : (node.shortName ?? node.name), level },
  ...node.children.flatMap((child) => flattenNode(child, level + 1)),
];

export const toCategoryOptions = (tree: CategoryNode[]): CategoryOption[] => tree.flatMap((node) => flattenNode(node, 1));

export const chunkPairs = <T,>(items: T[]): T[][] => {
  const columns: T[][] = [];
  for (let index = 0; index < items.length; index += 2) columns.push(items.slice(index, index + 2));
  return columns;
};
