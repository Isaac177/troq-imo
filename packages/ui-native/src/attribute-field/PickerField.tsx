import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useCatalogCopy } from '../copy/useCatalogCopy';
import { useNativeTheme } from '../theme/useNativeTheme';
import type { PickerOption } from './attributeFieldTypes';
import { fieldStyles } from './fieldStyles';
import { usePickerField } from './usePickerField';

type PickerFieldProps = {
  options: PickerOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  accessibilityLabel: string;
  selectedLabel?: string;
  search?: string;
  onSearchChange?: (search: string) => void;
  loading?: boolean;
  disabled?: boolean;
  invalid?: boolean;
};

export const PickerField = ({ options, value, onChange, placeholder, accessibilityLabel, selectedLabel, search, onSearchChange, loading, disabled, invalid }: PickerFieldProps) => {
  const colors = useNativeTheme();
  const copy = useCatalogCopy();
  const view = usePickerField({ options, value, selectedLabel, search, onSearchChange, onChange });
  return (
    <>
      <Pressable
        accessibilityRole="combobox"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: disabled === true, expanded: view.open }}
        disabled={disabled}
        onPress={view.show}
        style={({ pressed }) => [fieldStyles.control, { borderColor: invalid ? colors.destructive : colors.border, backgroundColor: colors.background }, pressed ? fieldStyles.pressed : null, disabled ? fieldStyles.disabled : null]}
      >
        <Text numberOfLines={1} style={{ fontSize: 12, color: view.label === '' ? colors.mutedForeground : colors.foreground }}>
          {view.label === '' ? placeholder : view.label}
        </Text>
      </Pressable>
      <Modal visible={view.open} transparent animationType="slide" onRequestClose={view.close}>
        <Pressable accessibilityLabel={copy.clear} style={styles.scrim} onPress={view.close} />
        <View style={[styles.sheet, { backgroundColor: colors.card }]}>
          <TextInput
            accessibilityLabel={copy.search}
            value={view.query}
            onChangeText={view.setQuery}
            placeholder={copy.search}
            placeholderTextColor={colors.mutedForeground}
            autoCorrect={false}
            style={[fieldStyles.control, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.background }]}
          />
          <FlatList
            data={view.visible}
            keyExtractor={(item) => item.value}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<Text style={[styles.empty, { color: colors.mutedForeground }]}>{loading ? copy.loading : copy.noOptions}</Text>}
            renderItem={({ item }) => (
              <Pressable accessibilityRole="button" onPress={() => view.select(item.value)} style={({ pressed }) => [styles.row, pressed ? fieldStyles.pressed : null]}>
                <Text style={{ fontSize: 12, color: item.value === value ? colors.primary : colors.foreground, fontWeight: item.value === value ? '600' : '400' }}>{item.label}</Text>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: { maxHeight: '92%', minHeight: '50%', borderTopLeftRadius: 14, borderTopRightRadius: 14, padding: 12, gap: 8 },
  row: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 4 },
  empty: { fontSize: 12, textAlign: 'center', paddingVertical: 24 },
});
