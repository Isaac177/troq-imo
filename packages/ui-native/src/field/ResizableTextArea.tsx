import { TextInput, View } from 'react-native';
import { GripHorizontal } from '../icon/icons';
import { useNativeTheme } from '../theme/useNativeTheme';
import { useResizableHeight } from './useResizableHeight';

type ResizableTextAreaProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  maxLength?: number;
  initialHeight?: number;
  minHeight?: number;
  maxHeight?: number;
};

export const ResizableTextArea = ({ label, value, onChange, disabled, invalid, maxLength, initialHeight = 200, minHeight = 120, maxHeight = 560 }: ResizableTextAreaProps) => {
  const colors = useNativeTheme();
  const view = useResizableHeight({ initial: initialHeight, min: minHeight, max: maxHeight });
  return (
    <View style={{ height: view.height }}>
      <TextInput
        accessibilityLabel={label}
        multiline
        textAlignVertical="top"
        value={value}
        onChangeText={onChange}
        maxLength={maxLength}
        editable={!disabled}
        placeholderTextColor={colors.mutedForeground}
        selectionColor={colors.primary}
        style={{
          flex: 1,
          borderWidth: 1,
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingTop: 10,
          paddingBottom: 28,
          fontSize: 15,
          borderColor: view.dragging ? colors.primary : invalid ? colors.destructive : colors.border,
          color: colors.foreground,
          backgroundColor: colors.background,
          opacity: disabled ? 0.5 : 1,
        }}
      />
      <View
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        {...view.handleProps}
        style={{ position: 'absolute', right: 0, bottom: 0, width: 48, height: 32, alignItems: 'flex-end', justifyContent: 'flex-end', paddingRight: 6, paddingBottom: 4 }}
      >
        <GripHorizontal size={18} color={view.dragging ? colors.primary : colors.mutedForeground} />
      </View>
    </View>
  );
};
