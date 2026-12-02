import { TextInput, View } from 'react-native';
import { useNativeTheme } from '../theme/useNativeTheme';
import { FieldFrame } from './FieldFrame';
import { PickerField } from './PickerField';
import type { ValueFieldProps } from './attributeFieldTypes';
import { fieldStyles } from './fieldStyles';
import { usePhoneInput } from './usePhoneInput';

type PhoneAttributeFieldProps = ValueFieldProps<string> & {
  fallbackCountry?: string;
  detectCountry?: () => Promise<string | null>;
};

export const PhoneAttributeField = ({ definition, value, onChange, error, disabled, fallbackCountry, detectCountry }: PhoneAttributeFieldProps) => {
  const colors = useNativeTheme();
  const view = usePhoneInput({ value, onChange, fallbackCountry, detectCountry });
  return (
    <FieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <View style={fieldStyles.row}>
        <View style={{ width: 110 }}>
          <PickerField options={view.options} value={view.countryCode} onChange={view.selectCountry} placeholder={view.countryLabel} selectedLabel={view.countryLabel} accessibilityLabel={definition.label} disabled={disabled} />
        </View>
        <TextInput
          accessibilityLabel={definition.label}
          keyboardType="phone-pad"
          autoComplete="tel"
          value={view.national}
          onChangeText={view.changeText}
          editable={!disabled}
          style={[fieldStyles.control, fieldStyles.grow, { borderColor: error ? colors.destructive : colors.border, color: colors.foreground, backgroundColor: colors.background }, disabled ? fieldStyles.disabled : null]}
        />
      </View>
    </FieldFrame>
  );
};
