export type CityOption = { code: string; name: string };

export type CategoryItem = {
  code: string;
  name: string;
  icon: string;
  param: 'offerKind' | 'propertyType';
};

export type HeaderData = {
  cities: CityOption[];
  languages: string[];
  city: string;
  categories: CategoryItem[];
  ownerUrl: string;
};
