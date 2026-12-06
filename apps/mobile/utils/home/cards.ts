import { formatListingAmount, formatNumber } from '@mungini/utils';
import type { CategoryBranch, CategoryNode, CategoryOption, HomeCard, HomeCategory, HomeCopy, ListingCard } from '@/types/home/home';

type Attribute = ListingCard['cardAttributes'][number];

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

export const priceText = (price: ListingCard['price'], language: string, copy: Pick<HomeCopy, 'perMonth' | 'priceOnRequest'>) => {
  const amount = price.model === 'ON_REQUEST' ? '' : formatListingAmount({ cdf: price.cdf, usd: price.usd }, language);
  if (amount === '') return copy.priceOnRequest;
  return price.period === 'MONTH' ? `${amount} ${copy.perMonth}` : amount;
};

export const toHomeCards = (items: ListingCard[], language: string, copy: HomeCopy): HomeCard[] =>
  items.map((card) => ({
    id: card.id,
    title: card.title,
    price: priceText(card.price, language, copy),
    place: card.regionName ?? '',
    facts: card.cardAttributes.map(attributeFact(language)).join(' · '),
    coverUrl: card.coverUrl ?? null,
    posted: card.publishedAt ? copy.postedAgo(card.publishedAt) : '',
  }));

export const toHomeCategories = (tree: CategoryNode[]): HomeCategory[] =>
  tree.map((node) => ({ code: node.path, name: node.name, icon: node.icon, imageUrl: node.imageUrl ?? null }));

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

export const chunkPattern = <T,>(items: T[], pattern: number[]): T[][] => {
  const rows: T[][] = [];
  let index = 0;
  let step = 0;
  while (index < items.length) {
    const size = pattern[step % pattern.length] ?? 2;
    rows.push(items.slice(index, index + size));
    index += size;
    step += 1;
  }
  return rows;
};

export const toCategoryBranches = (tree: CategoryNode[]): CategoryBranch[] =>
  tree.map((node) => ({
    code: node.path,
    name: node.name,
    icon: node.icon,
    imageUrl: node.imageUrl ?? null,
    count: node.listingCount,
    children: node.children.map((child) => ({
      code: child.path,
      name: child.shortName ?? child.name,
      icon: child.icon,
      imageUrl: child.imageUrl ?? null,
      count: child.listingCount,
    })),
  }));
