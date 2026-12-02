import { TextInput } from 'react-native';
import { useNativeTheme } from '../theme/useNativeTheme';
import { FieldFrame } from './FieldFrame';
import type { ValueFieldProps } from './attributeFieldTypes';
import { fieldStyles } from './fieldStyles';

export const UrlAttributeField = ({ definition, value, onChange, error, disabled }: ValueFieldProps<string>) => {
  const colors = useNativeTheme();
  return (
    <FieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <TextInput
        accessibilityLabel={definition.label}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        value={value}
        onChangeText={onChange}
        maxLength={definition.maxLength ?? undefined}
        editable={!disabled}
        style={[fieldStyles.control, { borderColor: error ? colors.destructive : colors.border, color: colors.foreground, backgroundColor: colors.background }, disabled ? fieldStyles.disabled : null]}
      />
    </FieldFrame>
  );
};
