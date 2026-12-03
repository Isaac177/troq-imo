import type { AttributeValue } from '@mungini/types';
import { BooleanAttributeField } from './BooleanAttributeField';
import { ChoiceAttributeField } from './ChoiceAttributeField';
import { DateAttributeField } from './DateAttributeField';
import { DecimalAttributeField } from './DecimalAttributeField';
import { DependentChoiceAttributeField } from './DependentChoiceAttributeField';
import { LongTextAttributeField } from './LongTextAttributeField';
import { MoneyAttributeField } from './MoneyAttributeField';
import { MultiChoiceAttributeField } from './MultiChoiceAttributeField';
import { NumberAttributeField } from './NumberAttributeField';
import { PhoneAttributeField } from './PhoneAttributeField';
import { RangeAttributeField } from './RangeAttributeField';
import { TextAttributeField } from './TextAttributeField';
import { UrlAttributeField } from './UrlAttributeField';
import { YearAttributeField } from './YearAttributeField';
import { asCodes, asFlag, asNullableText, asNumber, asRange, asText } from './attributeValueGuards';
import type { FieldCommonProps, OptionLookupProps } from './attributeFieldTypes';

export type AttributeFieldProps = FieldCommonProps &
  Partial<OptionLookupProps> & {
    value: AttributeValue | undefined;
    onChange: (value: AttributeValue) => void;
    dependency?: { label: string; selected: boolean };
    detectCountry?: () => Promise<string | null>;
    groupLabels?: Record<string, string>;
  };

export const AttributeField = ({ value, onChange, options = [], dependency, detectCountry, selectedLabel, search, onSearchChange, loading, groupLabels, ...common }: AttributeFieldProps) => {
  switch (common.definition.valueType) {
    case 'TEXT':
      return <TextAttributeField {...common} value={asText(value)} onChange={onChange} />;
    case 'LONG_TEXT':
      return <LongTextAttributeField {...common} value={asText(value)} onChange={onChange} />;
    case 'URL':
      return <UrlAttributeField {...common} value={asText(value)} onChange={onChange} />;
    case 'PHONE':
      return <PhoneAttributeField {...common} value={asText(value)} onChange={onChange} detectCountry={detectCountry} />;
    case 'INTEGER':
      return <NumberAttributeField {...common} value={asNumber(value)} onChange={onChange} />;
    case 'DECIMAL':
      return <DecimalAttributeField {...common} value={asNumber(value)} onChange={onChange} />;
    case 'MONEY_CDF':
      return <MoneyAttributeField {...common} value={asNumber(value)} onChange={onChange} />;
    case 'YEAR':
      return <YearAttributeField {...common} value={asNumber(value)} onChange={onChange} />;
    case 'BOOLEAN':
      return <BooleanAttributeField {...common} value={asFlag(value)} onChange={onChange} />;
    case 'DATE':
      return <DateAttributeField {...common} value={asNullableText(value)} onChange={onChange} />;
    case 'RANGE_INTEGER':
    case 'RANGE_MONEY_CDF':
      return <RangeAttributeField {...common} value={asRange(value)} onChange={onChange} />;
    case 'MULTI_CHOICE':
      return <MultiChoiceAttributeField {...common} value={asCodes(value)} onChange={onChange} options={options} groupLabels={groupLabels} />;
    case 'CHOICE':
      return dependency ? (
        <DependentChoiceAttributeField
          {...common}
          value={asNullableText(value)}
          onChange={onChange}
          options={options}
          selectedLabel={selectedLabel}
          search={search}
          onSearchChange={onSearchChange}
          loading={loading}
          parentLabel={dependency.label}
          parentSelected={dependency.selected}
        />
      ) : (
        <ChoiceAttributeField {...common} value={asNullableText(value)} onChange={onChange} options={options} selectedLabel={selectedLabel} search={search} onSearchChange={onSearchChange} loading={loading} />
      );
  }
};
