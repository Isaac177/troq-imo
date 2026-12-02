import { useEffect, useRef } from 'react';
import { useNativeState } from '@expo/ui';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { plusJakartaSans } from '@/theme/typography';

export const useTextInputField = (value: string, onChangeText: (value: string) => void) => {
  const colors = useThemeColors();
  const native = useNativeState(value);
  const lastText = useRef(value);

  useEffect(() => {
    if (value === lastText.current) return;
    lastText.current = value;
    native.set(value);
  }, [native, value]);

  const handleChangeText = (text: string) => {
    lastText.current = text;
    onChangeText(text);
  };

  return {
    value: native,
    onChangeText: handleChangeText,
    labelColor: colors.mutedForeground,
    placeholderTextColor: colors.mutedForeground,
    style: {
      width: '100%' as const,
      height: 36,
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 10,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    textStyle: { fontFamily: plusJakartaSans['400'],
      color: colors.foreground,
      fontSize: 12,
    },
  };
};
