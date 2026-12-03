import { Text, View } from 'react-native';
import { useNativeTheme } from '../theme/useNativeTheme';
import { FieldFrame } from './FieldFrame';
import { OptionChip } from './OptionChip';
import type { MultiChoiceFieldProps } from './attributeFieldTypes';
import { fieldStyles } from './fieldStyles';
import { useMultiChoiceField } from './useMultiChoiceField';

export const MultiChoiceAttributeField = ({ definition, value, onChange, options, groupLabels, error, disabled }: MultiChoiceFieldProps) => {
  const view = useMultiChoiceField({ value, onChange, options, groupLabels });
  const colors = useNativeTheme();
  return (
    <FieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <View accessibilityLabel={definition.label} style={{ gap: 12 }}>
        {view.sections.map((section) => (
          <View key={section.key} style={{ gap: 6 }}>
            {section.label ? <Text style={{ fontSize: 12, fontWeight: '600', color: colors.mutedForeground }}>{section.label}</Text> : null}
            <View style={fieldStyles.wrap}>
              {section.items.map((item) => (
                <OptionChip key={item.code} label={item.label} icon={item.icon} selected={view.isSelected(item.code)} onToggle={() => view.toggle(item.code)} disabled={disabled} />
              ))}
            </View>
          </View>
        ))}
      </View>
    </FieldFrame>
  );
};
