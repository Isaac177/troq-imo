export type CityOption = { code: string; name: string };

export type CategoryItem = {
  code: string;
  name: string;
  icon: string;
  level: number;
  parent: string | null;
  count: number;
  imageUrl: string | null;
};

export type HeaderData = {
  cities: CityOption[];
  languages: string[];
  city: string;
  categories: CategoryItem[];
  ownerUrl: string;
};
