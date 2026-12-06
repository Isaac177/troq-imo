import type { PriceCurrency, PriceModel, PricePeriod } from '@mungini/types';
import { AmountInput } from '../form/AmountInput';
import type { SelectOption } from '../form/selectOption';
import { Select } from '../form/Select';
import { AttributeFieldFrame } from './AttributeFieldFrame';
import type { PriceFieldErrors, PriceModelFormView } from './priceModelFieldTypes';
import { usePriceModelFieldOptions } from './usePriceModelFieldOptions';

type PriceModelFieldProps = {
  view: PriceModelFormView;
  unitOptions: SelectOption[];
  errors?: PriceFieldErrors;
  disabled?: boolean;
};

export const PriceModelField = ({ view, unitOptions, errors = {}, disabled }: PriceModelFieldProps) => {
  const { copy, modelOptions, periodOptions } = usePriceModelFieldOptions(view.allowedModels, view.allowedPeriods);
  const currencyOptions = view.currencies.map((code) => ({ value: code, label: code }));
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <AttributeFieldFrame label={copy.price.model} error={errors.model} required>
        <Select options={modelOptions} value={view.form.model} onValueChange={(value) => view.setModel(value as PriceModel)} placeholder={copy.choose} ariaLabel={copy.price.model} disabled={disabled} invalid={errors.model !== undefined} />
      </AttributeFieldFrame>
      {view.showAmount ? (
        <div className="animate-fade-in">
          <AttributeFieldFrame label={copy.price.currency}>
            <Select options={currencyOptions} value={view.form.currency} onValueChange={(value) => view.setCurrency(value as PriceCurrency)} ariaLabel={copy.price.currency} disabled={disabled} />
          </AttributeFieldFrame>
        </div>
      ) : null}
      {view.showAmount ? (
        <div className="animate-fade-in">
          <AttributeFieldFrame label={copy.price.amount} error={errors.cdf} required={view.amountRequired}>
            <AmountInput fractionDigits={view.form.currency === 'USD' ? 2 : 0} unit={view.form.currency} value={view.form.cdf} onValueChange={view.setCdf} ariaLabel={copy.price.amount} disabled={disabled} invalid={errors.cdf !== undefined} />
          </AttributeFieldFrame>
        </div>
      ) : null}
      {view.showMax ? (
        <div className="animate-fade-in">
          <AttributeFieldFrame label={copy.price.maxAmount} error={errors.maxCdf} required>
            <AmountInput fractionDigits={view.form.currency === 'USD' ? 2 : 0} unit={view.form.currency} value={view.form.maxCdf} onValueChange={view.setMaxCdf} ariaLabel={copy.price.maxAmount} disabled={disabled} invalid={errors.maxCdf !== undefined} />
          </AttributeFieldFrame>
        </div>
      ) : null}
      {view.showPeriod ? (
        <div className="animate-fade-in">
          <AttributeFieldFrame label={copy.price.period} error={errors.period}>
            <Select options={periodOptions} value={view.form.period} onValueChange={(value) => view.setPeriod(value as PricePeriod)} placeholder={copy.choose} ariaLabel={copy.price.period} disabled={disabled} invalid={errors.period !== undefined} />
          </AttributeFieldFrame>
        </div>
      ) : null}
      {view.showUnit ? (
        <div className="animate-fade-in">
          <AttributeFieldFrame label={copy.price.unit} error={errors.unit} required>
            <Select options={unitOptions} value={view.form.unit} onValueChange={view.setUnit} placeholder={copy.choose} ariaLabel={copy.price.unit} disabled={disabled} invalid={errors.unit !== undefined} />
          </AttributeFieldFrame>
        </div>
      ) : null}
    </div>
  );
};
