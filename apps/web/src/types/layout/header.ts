export type CityOption = { code: string; name: string };

export type CategoryItem = {
  code: string;
  name: string;
  icon: string;
  level: 1 | 2;
  parent: string | null;
};

export type HeaderData = {
  cities: CityOption[];
  languages: string[];
  city: string;
  categories: CategoryItem[];
  ownerUrl: string;
};
