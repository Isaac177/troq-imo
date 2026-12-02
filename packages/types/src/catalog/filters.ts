export type FilterState = Record<string, string[]>;

export type FilterFacetCounts = Record<string, number>;

export type FilterControls = {
  valuesOf: (param: string) => string[];
  valueOf: (param: string) => string;
  setSingle: (param: string, value: string | null) => void;
  toggle: (param: string, value: string) => void;
  setBoolean: (param: string, checked: boolean) => void;
};
