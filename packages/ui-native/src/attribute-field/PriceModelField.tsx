import { View } from 'react-native';
import type { PriceCurrency, PriceFieldErrors, PriceModel, PriceModelFormView, PricePeriod } from '@mungini/types';
import { AmountTextInput } from './AmountTextInput';
import { FieldFrame } from './FieldFrame';
import { PickerField } from './PickerField';
import type { PickerOption } from './attributeFieldTypes';
import { usePriceModelFieldOptions } from './usePriceModelFieldOptions';

type PriceModelFieldProps = {
  view: PriceModelFormView;
  unitOptions: PickerOption[];
  errors?: PriceFieldErrors;
  disabled?: boolean;
};

export const PriceModelField = ({ view, unitOptions, errors = {}, disabled }: PriceModelFieldProps) => {
  const { copy, modelOptions, periodOptions } = usePriceModelFieldOptions(view.allowedModels, view.allowedPeriods);
  const currencyOptions = view.currencies.map((code) => ({ value: code, label: code }));
  return (
    <View style={{ gap: 12 }}>
      <FieldFrame label={copy.price.model} error={errors.model} required>
        <PickerField options={modelOptions} value={view.form.model} onChange={(value) => view.setModel(value as PriceModel)} placeholder={copy.choose} accessibilityLabel={copy.price.model} disabled={disabled} invalid={errors.model !== undefined} />
      </FieldFrame>
      {view.showAmount ? (
        <FieldFrame label={copy.price.currency}>
          <PickerField options={currencyOptions} value={view.form.currency} onChange={(value) => view.setCurrency(value as PriceCurrency)} placeholder={copy.choose} accessibilityLabel={copy.price.currency} disabled={disabled} />
        </FieldFrame>
      ) : null}
      {view.showAmount ? (
        <FieldFrame label={copy.price.amount} error={errors.cdf} required={view.amountRequired}>
          <AmountTextInput fractionDigits={view.form.currency === 'USD' ? 2 : 0} raw={view.form.cdf} onRaw={view.setCdf} unit={view.form.currency} accessibilityLabel={copy.price.amount} disabled={disabled} invalid={errors.cdf !== undefined} />
        </FieldFrame>
      ) : null}
      {view.showMax ? (
        <FieldFrame label={copy.price.maxAmount} error={errors.maxCdf} required>
          <AmountTextInput fractionDigits={view.form.currency === 'USD' ? 2 : 0} raw={view.form.maxCdf} onRaw={view.setMaxCdf} unit={view.form.currency} accessibilityLabel={copy.price.maxAmount} disabled={disabled} invalid={errors.maxCdf !== undefined} />
        </FieldFrame>
      ) : null}
      {view.showPeriod ? (
        <FieldFrame label={copy.price.period} error={errors.period}>
          <PickerField options={periodOptions} value={view.form.period} onChange={(value) => view.setPeriod(value as PricePeriod)} placeholder={copy.choose} accessibilityLabel={copy.price.period} disabled={disabled} invalid={errors.period !== undefined} />
        </FieldFrame>
      ) : null}
      {view.showUnit ? (
        <FieldFrame label={copy.price.unit} error={errors.unit} required>
          <PickerField options={unitOptions} value={view.form.unit} onChange={view.setUnit} placeholder={copy.choose} accessibilityLabel={copy.price.unit} disabled={disabled} invalid={errors.unit !== undefined} />
        </FieldFrame>
      ) : null}
    </View>
  );
};
