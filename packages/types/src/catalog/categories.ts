import type { AttributeDefinition, AttributeGroup, OptionSets } from './attributes';
import type { ContactMode, ListingType, ModerationLevel, PriceModel, PricePeriod, SellerType } from './vocabularies';

export type CategoryNode = {
  id: string;
  parentId: string | null;
  slug: string;
  path: string;
  level: number;
  icon: string | null;
  position: number;
  name: string;
  shortName: string | null;
  listingCount: number;
  children: CategoryNode[];
};

export type CategoryRules = {
  listingTypes: ListingType[];
  priceModels: PriceModel[];
  pricePeriods: PricePeriod[];
  expiryDays: number;
  photosMin: number;
  photosMax: number;
  moderationLevel: ModerationLevel;
  contactMode: ContactMode;
  sellerTypes: SellerType[];
  allowsWanted: boolean;
  verticalModules: string[];
};

export type BreadcrumbItem = {
  id: string;
  slug: string;
  name: string;
};

export type CategorySchemaHeader = {
  id: string;
  slug: string;
  path: string;
  name: string;
  breadcrumb: BreadcrumbItem[];
  rules: CategoryRules;
};

export type CategorySchema = {
  category: CategorySchemaHeader;
  groups: AttributeGroup[];
  attributes: AttributeDefinition[];
  optionSets: OptionSets;
};
