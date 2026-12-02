import { StyleSheet, TextInput } from 'react-native';
import { useNativeTheme } from '../theme/useNativeTheme';
import { FieldFrame } from './FieldFrame';
import type { ValueFieldProps } from './attributeFieldTypes';
import { fieldStyles } from './fieldStyles';

export const LongTextAttributeField = ({ definition, value, onChange, error, disabled }: ValueFieldProps<string>) => {
  const colors = useNativeTheme();
  return (
    <FieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <TextInput
        accessibilityLabel={definition.label}
        multiline
        textAlignVertical="top"
        value={value}
        onChangeText={onChange}
        maxLength={definition.maxLength ?? undefined}
        editable={!disabled}
        style={[fieldStyles.control, styles.area, { borderColor: error ? colors.destructive : colors.border, color: colors.foreground, backgroundColor: colors.background }, disabled ? fieldStyles.disabled : null]}
      />
    </FieldFrame>
  );
};

const styles = StyleSheet.create({ area: { minHeight: 96, paddingVertical: 8 } });
