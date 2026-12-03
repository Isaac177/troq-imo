import { View } from 'react-native';
import type { PriceFieldErrors, PriceModel, PriceModelFormView, PricePeriod } from '@mungini/types';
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
  return (
    <View style={{ gap: 12 }}>
      <FieldFrame label={copy.price.model} error={errors.model} required>
        <PickerField options={modelOptions} value={view.form.model} onChange={(value) => view.setModel(value as PriceModel)} placeholder={copy.choose} accessibilityLabel={copy.price.model} disabled={disabled} invalid={errors.model !== undefined} />
      </FieldFrame>
      {view.showAmount ? (
        <FieldFrame label={copy.price.amount} error={errors.cdf} required={view.amountRequired}>
          <AmountTextInput raw={view.form.cdf} onRaw={view.setCdf} unit="CDF" accessibilityLabel={copy.price.amount} disabled={disabled} invalid={errors.cdf !== undefined} />
        </FieldFrame>
      ) : null}
      {view.showMax ? (
        <FieldFrame label={copy.price.maxAmount} error={errors.maxCdf} required>
          <AmountTextInput raw={view.form.maxCdf} onRaw={view.setMaxCdf} unit="CDF" accessibilityLabel={copy.price.maxAmount} disabled={disabled} invalid={errors.maxCdf !== undefined} />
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
