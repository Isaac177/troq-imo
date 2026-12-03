import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import { Eye, EyeOff } from '../icon/icons';
import { Text } from '../text/Text';
import { useNativeTheme } from '../theme/useNativeTheme';
import { useTextField } from './useTextField';

export type TextFieldProps = Omit<TextInputProps, 'style' | 'className' | 'secureTextEntry' | 'onChangeText'> & {
  label: string;
  onChangeText: (value: string) => void;
  help?: string;
  error?: string | null;
  secure?: boolean;
  showLabel?: string;
  hideLabel?: string;
  centered?: boolean;
};

export const TextField = ({ label, help, error, secure = false, showLabel = '', hideLabel = '', centered = false, editable = true, ...input }: TextFieldProps) => {
  const colors = useNativeTheme();
  const field = useTextField(secure);
  const border = error ? 'border-destructive' : field.focused ? 'border-primary' : 'border-border';

  return (
    <View className="gap-1">
      <Text variant="label" color="muted">
        {label}
      </Text>
      <View className={`h-12 flex-row items-center rounded-lg border bg-background pl-3 duration-200 ${border} ${editable ? '' : 'opacity-50'}`}>
        <TextInput
          {...input}
          accessibilityLabel={label}
          editable={editable}
          secureTextEntry={field.hidden}
          onFocus={field.onFocus}
          onBlur={field.onBlur}
          placeholderTextColor={colors.mutedForeground}
          selectionColor={colors.primary}
          className={`h-full min-w-0 flex-1 text-body leading-none text-foreground ${centered ? 'text-center' : ''}`}
        />
        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={field.revealed ? hideLabel : showLabel}
            hitSlop={6}
            onPress={field.toggleReveal}
            className="h-full w-10 items-center justify-center duration-200 active:opacity-60"
          >
            {field.revealed ? <EyeOff size={16} color={colors.mutedForeground} /> : <Eye size={16} color={colors.mutedForeground} />}
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text variant="label" color="destructive" accessibilityRole="alert">
          {error}
        </Text>
      ) : help ? (
        <Text variant="label" color="muted">
          {help}
        </Text>
      ) : null}
    </View>
  );
};
