import { TextInput, View } from 'react-native';
import { PickerField } from '../attribute-field/PickerField';
import { usePhoneInput } from '../attribute-field/usePhoneInput';
import { Text } from '../text/Text';
import { useNativeTheme } from '../theme/useNativeTheme';
import { useTextField } from './useTextField';

type PhoneFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  editable?: boolean;
  fallbackCountry?: string;
};

export const PhoneField = ({ label, value, onChange, error, editable = true, fallbackCountry = 'CD' }: PhoneFieldProps) => {
  const colors = useNativeTheme();
  const phone = usePhoneInput({ value, onChange, fallbackCountry });
  const field = useTextField(false);
  const border = error ? 'border-destructive' : field.focused ? 'border-primary' : 'border-border';

  return (
    <View className="gap-1">
      <Text variant="label" color="muted">
        {label}
      </Text>
      <View className={`flex-row items-center gap-2 ${editable ? '' : 'opacity-50'}`}>
        <View className="w-28">
          <PickerField
            options={phone.options}
            value={phone.countryCode}
            onChange={phone.selectCountry}
            placeholder={phone.countryLabel}
            selectedLabel={phone.countryLabel}
            accessibilityLabel={label}
            disabled={!editable}
            invalid={Boolean(error)}
          />
        </View>
        <View className={`h-12 min-w-0 flex-1 rounded-lg border bg-background px-3 duration-200 ${border}`}>
          <TextInput
            accessibilityLabel={label}
            keyboardType="phone-pad"
            autoComplete="tel"
            value={phone.national}
            onChangeText={phone.changeText}
            editable={editable}
            onFocus={field.onFocus}
            onBlur={field.onBlur}
            placeholderTextColor={colors.mutedForeground}
            selectionColor={colors.primary}
            className="h-full text-body leading-none text-foreground"
          />
        </View>
      </View>
      {error ? (
        <Text variant="label" color="destructive" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
};
