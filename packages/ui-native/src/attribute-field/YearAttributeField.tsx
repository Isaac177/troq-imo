import { TextInput } from 'react-native';
import { useNativeTheme } from '../theme/useNativeTheme';
import { FieldFrame } from './FieldFrame';
import type { ValueFieldProps } from './attributeFieldTypes';
import { fieldStyles } from './fieldStyles';
import { useYearField } from './useYearField';

export const YearAttributeField = ({ definition, value, onChange, error, disabled }: ValueFieldProps<number | null>) => {
  const colors = useNativeTheme();
  const view = useYearField({ value, onChange });
  return (
    <FieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <TextInput
        accessibilityLabel={definition.label}
        keyboardType="number-pad"
        maxLength={4}
        value={view.text}
        onChangeText={view.change}
        editable={!disabled}
        style={[fieldStyles.control, { borderColor: error ? colors.destructive : colors.border, color: colors.foreground, backgroundColor: colors.background }, disabled ? fieldStyles.disabled : null]}
      />
    </FieldFrame>
  );
};
