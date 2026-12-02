import type { TextInputProps } from 'react-native';
import { Column, Text, TextInput } from '@expo/ui';
import { useTextInputField } from '@/hooks/common/useTextInputField';
import { plusJakartaSans } from '@/theme/typography';

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoComplete?: TextInputProps['autoComplete'];
  keyboardType?: TextInputProps['keyboardType'];
};

export default function TextInputField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  autoCapitalize,
  autoComplete,
  keyboardType,
}: Props) {
  const field = useTextInputField(value, onChangeText);

  return (
    <Column spacing={4} style={{ width: '100%' }}>
      <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: field.labelColor, fontSize: 11 }}>{label}</Text>
      <TextInput
        value={field.value}
        onChangeText={field.onChangeText}
        placeholder={placeholder}
        placeholderTextColor={field.placeholderTextColor}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete}
        keyboardType={keyboardType}
        style={field.style}
        textStyle={field.textStyle}
      />
    </Column>
  );
}
