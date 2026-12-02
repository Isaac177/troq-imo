import { TextInput } from 'react-native';
import { useNativeTheme } from '../theme/useNativeTheme';
import { FieldFrame } from './FieldFrame';
import type { ValueFieldProps } from './attributeFieldTypes';
import { fieldStyles } from './fieldStyles';
import { useDateTextField } from './useDateTextField';

export const DateAttributeField = ({ definition, value, onChange, error, disabled }: ValueFieldProps<string | null>) => {
  const colors = useNativeTheme();
  const view = useDateTextField({ value, onChange });
  return (
    <FieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <TextInput
        accessibilityLabel={definition.label}
        keyboardType="number-pad"
        maxLength={10}
        value={view.text}
        onChangeText={view.change}
        editable={!disabled}
        style={[fieldStyles.control, { borderColor: error ? colors.destructive : colors.border, color: colors.foreground, backgroundColor: colors.background }, disabled ? fieldStyles.disabled : null]}
      />
    </FieldFrame>
  );
};
