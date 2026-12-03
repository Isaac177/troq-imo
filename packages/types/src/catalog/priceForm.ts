import type { PriceModel, PricePeriod } from './vocabularies';

export type PriceFormValue = {
  model: PriceModel | '';
  cdf: string;
  maxCdf: string;
  period: PricePeriod | '';
  unit: string;
};

export type PriceModelFormView = {
  form: PriceFormValue;
  allowedModels: PriceModel[];
  allowedPeriods: PricePeriod[];
  showAmount: boolean;
  amountRequired: boolean;
  showMax: boolean;
  showPeriod: boolean;
  showUnit: boolean;
  setModel: (model: PriceModel) => void;
  setCdf: (cdf: string) => void;
  setMaxCdf: (maxCdf: string) => void;
  setPeriod: (period: PricePeriod) => void;
  setUnit: (unit: string) => void;
};

export type PriceFieldErrors = Partial<Record<'model' | 'cdf' | 'maxCdf' | 'period' | 'unit', string>>;
